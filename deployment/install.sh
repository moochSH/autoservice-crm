#!/bin/bash

# AutoService CRM - Автоматический скрипт установки для VPS
# Поддерживает Ubuntu 20.04+ и CentOS 8+

set -e  # Остановить выполнение при ошибке

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Логирование
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

warn() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
    exit 1
}

info() {
    echo -e "${BLUE}[INFO] $1${NC}"
}

# Автоматическое получение root прав
ensure_root() {
    if [[ $EUID -ne 0 ]]; then
        info "Скрипт требует root права. Перезапускаем с sudo..."
        
        # Проверим, есть ли sudo у пользователя
        if ! command -v sudo >/dev/null 2>&1; then
            error "sudo не установлен. Установите sudo или запустите скрипт от root."
        fi
        
        # Перезапуск скрипта с sudo, передавая все аргументы
        exec sudo -E bash "$0" "$@"
    fi
    
    log "✅ Скрипт запущен с root правами"
}

# Определение операционной системы
detect_os() {
    if [[ -f /etc/os-release ]]; then
        . /etc/os-release
        OS=$NAME
        VERSION=$VERSION_ID
    else
        error "Не удалось определить операционную систему"
    fi
    
    case $OS in
        "Ubuntu"*)
            OS_FAMILY="debian"
            PACKAGE_MANAGER="apt"
            ;;
        "CentOS"*|"Red Hat"*|"Rocky"*|"AlmaLinux"*)
            OS_FAMILY="rhel"
            PACKAGE_MANAGER="yum"
            ;;
        *)
            error "Неподдерживаемая операционная система: $OS"
            ;;
    esac
    
    log "Операционная система: $OS $VERSION"
}

# Настройка переменных
setup_variables() {
    # Настройки по умолчанию
    APP_NAME="autoservice-crm"
    APP_USER="autoservice"
    APP_DIR="/opt/$APP_NAME"
    DOMAIN="${DOMAIN:-localhost}"
    PORT="${PORT:-5000}"
    CLIENT_PORT="${CLIENT_PORT:-3000}"
    
    # Node.js версия
    NODE_VERSION="20"
    
    log "Настройки установки:"
    info "  Приложение: $APP_NAME"
    info "  Пользователь: $APP_USER"
    info "  Директория: $APP_DIR"
    info "  Домен: $DOMAIN"
    info "  Порт API: $PORT"
    info "  Порт клиента: $CLIENT_PORT"
}

# Обновление системы
update_system() {
    log "Обновление системы..."
    
    case $PACKAGE_MANAGER in
        "apt")
            sudo apt update && sudo apt upgrade -y
            ;;
        "yum")
            sudo yum update -y
            ;;
    esac
}

# Установка базовых пакетов
install_base_packages() {
    log "Установка базовых пакетов..."
    
    case $PACKAGE_MANAGER in
        "apt")
            sudo apt install -y curl wget git unzip nginx sqlite3 ufw fail2ban
            ;;
        "yum")
            sudo yum install -y curl wget git unzip nginx sqlite fail2ban
            # Установка firewalld для CentOS
            sudo yum install -y firewalld
            sudo systemctl enable --now firewalld
            ;;
    esac
}

# Установка Node.js
install_nodejs() {
    log "Установка Node.js $NODE_VERSION..."
    
    # Проверка, установлен ли уже Node.js нужной версии
    if command -v node &> /dev/null; then
        CURRENT_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
        if [[ "$CURRENT_VERSION" == "$NODE_VERSION" ]]; then
            log "Node.js $NODE_VERSION уже установлен"
            return
        fi
    fi
    
    # Установка через NodeSource репозиторий
    curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | sudo -E bash -
    
    case $PACKAGE_MANAGER in
        "apt")
            sudo apt install -y nodejs
            ;;
        "yum")
            sudo yum install -y nodejs npm
            ;;
    esac
    
    # Проверка установки
    node_version=$(node -v)
    npm_version=$(npm -v)
    log "Установлен Node.js $node_version и npm $npm_version"
}

# Создание пользователя приложения
create_app_user() {
    log "Создание пользователя приложения..."
    
    if id "$APP_USER" &>/dev/null; then
        log "Пользователь $APP_USER уже существует"
    else
        sudo useradd -r -s /bin/bash -d $APP_DIR $APP_USER
        log "Создан пользователь $APP_USER"
    fi
}

# Клонирование репозитория (если не локальная установка)
clone_repository() {
    log "Настройка директории приложения..."
    
    sudo mkdir -p $APP_DIR
    
    # Если скрипт запущен из директории проекта, копируем файлы
    if [[ -f "package.json" && -f "src/App.tsx" ]]; then
        log "Копирование файлов проекта..."
        sudo cp -r . $APP_DIR/
        sudo chown -R $APP_USER:$APP_USER $APP_DIR
    else
        error "Запустите скрипт из корневой директории проекта AutoService CRM"
    fi
}

# Установка зависимостей приложения
install_app_dependencies() {
    log "Установка зависимостей приложения..."
    
    cd $APP_DIR
    sudo -u $APP_USER npm ci --production=false
    
    log "Сборка приложения..."
    sudo -u $APP_USER npm run build
}

# Настройка базы данных
setup_database() {
    log "Настройка базы данных..."
    
    # Создание директории для базы данных
    sudo mkdir -p $APP_DIR/data
    sudo chown $APP_USER:$APP_USER $APP_DIR/data
    
    # База данных будет создана автоматически при первом запуске
    log "База данных будет инициализирована при первом запуске"
}

# Создание systemd сервисов
create_systemd_services() {
    log "Создание systemd сервисов..."
    
    # Сервис для backend
    sudo tee /etc/systemd/system/${APP_NAME}-api.service > /dev/null <<EOF
[Unit]
Description=AutoService CRM API Server
After=network.target

[Service]
Type=simple
User=$APP_USER
WorkingDirectory=$APP_DIR
ExecStart=/usr/bin/node server/index.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=$PORT

# Логирование
StandardOutput=journal
StandardError=journal
SyslogIdentifier=${APP_NAME}-api

[Install]
WantedBy=multi-user.target
EOF

    # Перезагрузка systemd и включение сервиса
    sudo systemctl daemon-reload
    sudo systemctl enable ${APP_NAME}-api.service
    
    log "Systemd сервисы созданы"
}

# Настройка Nginx
setup_nginx() {
    log "Настройка Nginx..."
    
    # Удаление дефолтного сайта
    sudo rm -f /etc/nginx/sites-enabled/default 2>/dev/null || true
    
    # Создание конфигурации для приложения
    sudo tee /etc/nginx/sites-available/$APP_NAME > /dev/null <<EOF
server {
    listen 80;
    server_name $DOMAIN;
    
    # Статические файлы клиента
    location / {
        root $APP_DIR/dist/client;
        try_files \$uri \$uri/ /index.html;
        
        # Кэширование статических ресурсов
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
    
    # API запросы
    location /api/ {
        proxy_pass http://localhost:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        
        # Таймауты
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
    
    # Логирование
    access_log /var/log/nginx/${APP_NAME}_access.log;
    error_log /var/log/nginx/${APP_NAME}_error.log;
}
EOF

    # Включение сайта
    sudo ln -sf /etc/nginx/sites-available/$APP_NAME /etc/nginx/sites-enabled/
    
    # Проверка конфигурации
    sudo nginx -t
    
    # Перезапуск Nginx
    sudo systemctl enable nginx
    sudo systemctl restart nginx
    
    log "Nginx настроен"
}

# Настройка firewall
setup_firewall() {
    log "Настройка firewall..."
    
    case $OS_FAMILY in
        "debian")
            # UFW для Ubuntu/Debian
            sudo ufw --force reset
            sudo ufw default deny incoming
            sudo ufw default allow outgoing
            sudo ufw allow ssh
            sudo ufw allow 'Nginx Full'
            sudo ufw --force enable
            ;;
        "rhel")
            # Firewalld для RHEL/CentOS
            sudo firewall-cmd --permanent --add-service=ssh
            sudo firewall-cmd --permanent --add-service=http
            sudo firewall-cmd --permanent --add-service=https
            sudo firewall-cmd --reload
            ;;
    esac
    
    log "Firewall настроен"
}

# Настройка fail2ban
setup_fail2ban() {
    log "Настройка Fail2ban..."
    
    sudo tee /etc/fail2ban/jail.local > /dev/null <<EOF
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5

[sshd]
enabled = true
port = ssh
logpath = /var/log/auth.log
maxretry = 3

[nginx-http-auth]
enabled = true
filter = nginx-http-auth
port = http,https
logpath = /var/log/nginx/*error.log
maxretry = 3

[nginx-limit-req]
enabled = true
filter = nginx-limit-req
port = http,https
logpath = /var/log/nginx/*error.log
maxretry = 10
EOF

    sudo systemctl enable fail2ban
    sudo systemctl restart fail2ban
    
    log "Fail2ban настроен"
}

# Создание конфигурационного файла приложения
create_app_config() {
    log "Создание конфигурации приложения..."
    
    sudo tee $APP_DIR/.env > /dev/null <<EOF
# Производственная конфигурация AutoService CRM
NODE_ENV=production
PORT=$PORT

# База данных
DATABASE_PATH=./data/crm.db

# Логирование
LOG_LEVEL=info
LOG_FILE=./logs/app.log

# Безопасность
SESSION_SECRET=$(openssl rand -base64 32)

# Создано автоматически $(date)
EOF

    sudo chown $APP_USER:$APP_USER $APP_DIR/.env
    sudo chmod 600 $APP_DIR/.env
    
    log "Конфигурация создана"
}

# Создание скриптов управления
create_management_scripts() {
    log "Создание скриптов управления..."
    
    # Скрипт запуска/остановки
    sudo tee /usr/local/bin/${APP_NAME}-ctl > /dev/null <<'EOF'
#!/bin/bash

APP_NAME="autoservice-crm"
SERVICE_NAME="${APP_NAME}-api"

case "$1" in
    start)
        echo "Запуск $APP_NAME..."
        sudo systemctl start $SERVICE_NAME
        ;;
    stop)
        echo "Остановка $APP_NAME..."
        sudo systemctl stop $SERVICE_NAME
        ;;
    restart)
        echo "Перезапуск $APP_NAME..."
        sudo systemctl restart $SERVICE_NAME
        ;;
    status)
        sudo systemctl status $SERVICE_NAME
        ;;
    logs)
        sudo journalctl -u $SERVICE_NAME -f
        ;;
    *)
        echo "Использование: $0 {start|stop|restart|status|logs}"
        exit 1
        ;;
esac
EOF

    sudo chmod +x /usr/local/bin/${APP_NAME}-ctl
    
    log "Скрипты управления созданы"
    info "Используйте: ${APP_NAME}-ctl {start|stop|restart|status|logs}"
}

# Запуск приложения
start_application() {
    log "Запуск приложения..."
    
    sudo systemctl start ${APP_NAME}-api
    sleep 5
    
    # Проверка статуса
    if sudo systemctl is-active --quiet ${APP_NAME}-api; then
        log "✅ Приложение успешно запущено!"
    else
        error "❌ Ошибка запуска приложения. Проверьте логи: journalctl -u ${APP_NAME}-api"
    fi
}

# Финальная проверка
final_check() {
    log "Финальная проверка установки..."
    
    # Проверка доступности API
    if curl -s http://localhost:$PORT/api/health > /dev/null; then
        log "✅ API сервер работает"
    else
        warn "⚠️  API сервер недоступен"
    fi
    
    # Проверка Nginx
    if curl -s http://localhost > /dev/null; then
        log "✅ Nginx работает"
    else
        warn "⚠️  Nginx недоступен"
    fi
    
    # Информация о доступе
    log "🎉 Установка завершена!"
    info ""
    info "📋 Информация о приложении:"
    info "  URL: http://$DOMAIN"
    info "  API: http://$DOMAIN/api"
    info "  Директория: $APP_DIR"
    info "  Пользователь: $APP_USER"
    info ""
    info "🔧 Управление:"
    info "  Запуск:     ${APP_NAME}-ctl start"
    info "  Остановка:  ${APP_NAME}-ctl stop"
    info "  Перезапуск: ${APP_NAME}-ctl restart"
    info "  Статус:     ${APP_NAME}-ctl status"
    info "  Логи:       ${APP_NAME}-ctl logs"
    info ""
    info "📝 Логи:"
    info "  Приложение: journalctl -u ${APP_NAME}-api"
    info "  Nginx:      tail -f /var/log/nginx/${APP_NAME}_error.log"
    info ""
    info "🔐 Настройте SSL сертификат для продакшена!"
}

# Основная функция
main() {
    log "🚀 Начало установки AutoService CRM на VPS"
    
    ensure_root
    detect_os
    setup_variables
    
    update_system
    install_base_packages
    install_nodejs
    create_app_user
    clone_repository
    install_app_dependencies
    setup_database
    create_app_config
    create_systemd_services
    setup_nginx
    setup_firewall
    setup_fail2ban
    create_management_scripts
    start_application
    final_check
}

# Обработка сигналов
trap 'error "Установка прервана пользователем"' INT TERM

# Запуск установки
main "$@"