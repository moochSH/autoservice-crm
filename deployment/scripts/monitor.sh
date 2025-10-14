#!/bin/bash

# Скрипт мониторинга AutoService CRM

# Настройки
APP_NAME="autoservice-crm"
SERVICE_NAME="${APP_NAME}-api"
API_URL="http://localhost:5000/api/health"
LOG_FILE="/var/log/${APP_NAME}-monitor.log"

# Цвета для вывода
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log() {
    local message="[$(date +'%Y-%m-%d %H:%M:%S')] $1"
    echo -e "${GREEN}$message${NC}"
    echo "$message" >> $LOG_FILE
}

warn() {
    local message="[WARNING] $1"
    echo -e "${YELLOW}$message${NC}"
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $message" >> $LOG_FILE
}

error() {
    local message="[ERROR] $1"
    echo -e "${RED}$message${NC}"
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $message" >> $LOG_FILE
}

# Функция проверки сервиса
check_service() {
    if systemctl is-active --quiet $SERVICE_NAME; then
        log "✅ Сервис $SERVICE_NAME работает"
        return 0
    else
        error "❌ Сервис $SERVICE_NAME не работает"
        return 1
    fi
}

# Функция проверки API
check_api() {
    if curl -s --connect-timeout 10 $API_URL > /dev/null; then
        log "✅ API доступен по адресу $API_URL"
        return 0
    else
        error "❌ API недоступен по адресу $API_URL"
        return 1
    fi
}

# Функция проверки Nginx
check_nginx() {
    if systemctl is-active --quiet nginx; then
        log "✅ Nginx работает"
        if curl -s --connect-timeout 10 http://localhost > /dev/null; then
            log "✅ Веб-сервер отвечает"
            return 0
        else
            warn "⚠️  Nginx запущен, но не отвечает"
            return 1
        fi
    else
        error "❌ Nginx не работает"
        return 1
    fi
}

# Функция проверки базы данных
check_database() {
    local db_path="/opt/$APP_NAME/data/crm.db"
    if [[ -f "$db_path" ]]; then
        if sqlite3 "$db_path" "SELECT 1;" > /dev/null 2>&1; then
            log "✅ База данных доступна"
            return 0
        else
            error "❌ База данных повреждена"
            return 1
        fi
    else
        error "❌ Файл базы данных не найден: $db_path"
        return 1
    fi
}

# Функция проверки дискового пространства
check_disk_space() {
    local usage=$(df /opt/$APP_NAME | awk 'NR==2 {print $5}' | sed 's/%//')
    if [[ $usage -lt 80 ]]; then
        log "✅ Свободное место на диске: $(expr 100 - $usage)%"
        return 0
    elif [[ $usage -lt 90 ]]; then
        warn "⚠️  Предупреждение: свободное место на диске: $(expr 100 - $usage)%"
        return 1
    else
        error "❌ Критически мало места на диске: $(expr 100 - $usage)%"
        return 1
    fi
}

# Функция проверки памяти
check_memory() {
    local memory_usage=$(free | awk 'NR==2{printf "%.0f", $3*100/$2}')
    if [[ $memory_usage -lt 80 ]]; then
        log "✅ Использование памяти: ${memory_usage}%"
        return 0
    elif [[ $memory_usage -lt 90 ]]; then
        warn "⚠️  Высокое использование памяти: ${memory_usage}%"
        return 1
    else
        error "❌ Критическое использование памяти: ${memory_usage}%"
        return 1
    fi
}

# Функция получения статистики процесса
get_process_stats() {
    local pid=$(systemctl show --property MainPID --value $SERVICE_NAME)
    if [[ "$pid" != "0" && -n "$pid" ]]; then
        local cpu_usage=$(ps -p $pid -o %cpu --no-headers | tr -d ' ')
        local mem_usage=$(ps -p $pid -o %mem --no-headers | tr -d ' ')
        log "📊 Статистика процесса (PID: $pid): CPU: ${cpu_usage}%, RAM: ${mem_usage}%"
    else
        warn "Не удалось получить статистику процесса"
    fi
}

# Функция автоматического восстановления
auto_recovery() {
    local service_failed=false
    
    # Проверка и перезапуск сервиса
    if ! check_service; then
        warn "Попытка перезапуска сервиса $SERVICE_NAME..."
        systemctl restart $SERVICE_NAME
        sleep 10
        if check_service; then
            log "✅ Сервис успешно перезапущен"
        else
            error "❌ Не удалось перезапустить сервис"
            service_failed=true
        fi
    fi
    
    # Проверка и перезапуск Nginx
    if ! check_nginx; then
        warn "Попытка перезапуска Nginx..."
        systemctl restart nginx
        sleep 5
        if check_nginx; then
            log "✅ Nginx успешно перезапущен"
        else
            error "❌ Не удалось перезапустить Nginx"
        fi
    fi
    
    return $service_failed
}

# Основная функция мониторинга
monitor() {
    log "🔍 Запуск проверки состояния $APP_NAME"
    
    local errors=0
    
    # Базовые проверки
    check_service || ((errors++))
    check_api || ((errors++))
    check_nginx || ((errors++))
    check_database || ((errors++))
    
    # Проверки ресурсов
    check_disk_space || ((errors++))
    check_memory || ((errors++))
    
    # Статистика
    get_process_stats
    
    # Результат
    if [[ $errors -eq 0 ]]; then
        log "🎉 Все проверки пройдены успешно"
        return 0
    else
        error "❌ Обнаружено $errors проблем"
        return 1
    fi
}

# Функция вывода полного статуса
status() {
    echo "📋 Статус AutoService CRM:"
    echo "=========================="
    
    # Статус сервисов
    echo -n "API Сервис: "
    systemctl is-active $SERVICE_NAME
    
    echo -n "Nginx: "
    systemctl is-active nginx
    
    # Время работы
    echo "Время работы API: $(systemctl show --property ActiveEnterTimestamp --value $SERVICE_NAME | cut -d' ' -f2-3)"
    
    # Версия приложения
    if [[ -f "/opt/$APP_NAME/package.json" ]]; then
        local version=$(grep '"version"' /opt/$APP_NAME/package.json | cut -d'"' -f4)
        echo "Версия: $version"
    fi
    
    # Использование ресурсов
    echo "Использование диска: $(df /opt/$APP_NAME | awk 'NR==2 {print $5}')"
    echo "Использование памяти: $(free | awk 'NR==2{printf "%.0f%%", $3*100/$2}')"
    
    # Последние логи
    echo "Последние 5 записей в логах:"
    journalctl -u $SERVICE_NAME -n 5 --no-pager -o short
}

# Обработка параметров командной строки
case "${1:-monitor}" in
    "monitor")
        monitor
        ;;
    "status")
        status
        ;;
    "recovery")
        auto_recovery
        ;;
    "help"|"--help"|"-h")
        echo "Использование: $0 [команда]"
        echo ""
        echo "Команды:"
        echo "  monitor   - Выполнить проверки мониторинга (по умолчанию)"
        echo "  status    - Показать подробный статус"
        echo "  recovery  - Попытаться автоматически восстановить сервисы"
        echo "  help      - Показать эту справку"
        ;;
    *)
        error "Неизвестная команда: $1"
        echo "Используйте '$0 help' для справки"
        exit 1
        ;;
esac