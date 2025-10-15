#!/bin/bash

# Скрипт резервного копирования AutoService CRM

set -e

# Настройки
APP_DIR="/opt/autoservice-crm"
BACKUP_DIR="/var/backups/autoservice-crm"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=30

# Цвета для вывода
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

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

# Проверка прав доступа
if [[ $EUID -ne 0 ]]; then
    error "Этот скрипт должен запускаться от имени root"
fi

# Создание директории для бэкапов
mkdir -p $BACKUP_DIR

log "Начало резервного копирования AutoService CRM"

# Резервная копия базы данных
if [[ -f "$APP_DIR/data/crm.db" ]]; then
    log "Создание резервной копии базы данных..."
    cp "$APP_DIR/data/crm.db" "$BACKUP_DIR/crm_db_$DATE.db"
    gzip "$BACKUP_DIR/crm_db_$DATE.db"
    log "✅ База данных скопирована: crm_db_$DATE.db.gz"
else
    warn "База данных не найдена: $APP_DIR/data/crm.db"
fi

# Резервная копия конфигурации
if [[ -f "$APP_DIR/.env" ]]; then
    log "Создание резервной копии конфигурации..."
    cp "$APP_DIR/.env" "$BACKUP_DIR/env_$DATE"
    log "✅ Конфигурация скопирована: env_$DATE"
fi

# Резервная копия логов (если есть)
if [[ -d "$APP_DIR/logs" ]]; then
    log "Создание резервной копии логов..."
    tar -czf "$BACKUP_DIR/logs_$DATE.tar.gz" -C "$APP_DIR" logs/
    log "✅ Логи скопированы: logs_$DATE.tar.gz"
fi

# Создание полного архива
log "Создание полного архива приложения..."
tar --exclude='node_modules' \
    --exclude='dist' \
    --exclude='*.log' \
    --exclude='.git' \
    -czf "$BACKUP_DIR/full_backup_$DATE.tar.gz" \
    -C /opt autoservice-crm/

log "✅ Полный архив создан: full_backup_$DATE.tar.gz"

# Удаление старых бэкапов
log "Удаление бэкапов старше $RETENTION_DAYS дней..."
find $BACKUP_DIR -name "*.gz" -type f -mtime +$RETENTION_DAYS -delete
find $BACKUP_DIR -name "env_*" -type f -mtime +$RETENTION_DAYS -delete

# Установка правильных прав доступа
chown -R root:root $BACKUP_DIR
chmod 600 $BACKUP_DIR/*

# Вывод статистики
BACKUP_SIZE=$(du -sh $BACKUP_DIR | cut -f1)
BACKUP_COUNT=$(ls -1 $BACKUP_DIR | wc -l)

log "🎉 Резервное копирование завершено!"
log "Директория бэкапов: $BACKUP_DIR"
log "Размер директории: $BACKUP_SIZE"
log "Количество файлов: $BACKUP_COUNT"

# Проверка целостности последнего бэкапа
log "Проверка целостности архива..."
if tar -tzf "$BACKUP_DIR/full_backup_$DATE.tar.gz" > /dev/null; then
    log "✅ Архив прошел проверку целостности"
else
    error "❌ Ошибка целостности архива!"
fi