#!/bin/bash

# Скрипт для настройки SSL сертификата с помощью Let's Encrypt

set -e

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

# Проверка параметров
if [ $# -eq 0 ]; then
    error "Использование: $0 <domain> [email]"
fi

DOMAIN=$1
EMAIL=${2:-admin@$DOMAIN}

log "Настройка SSL сертификата для домена: $DOMAIN"
log "Email для уведомлений: $EMAIL"

# Проверка, что Nginx работает
if ! systemctl is-active --quiet nginx; then
    error "Nginx не запущен. Запустите его перед настройкой SSL"
fi

# Установка Certbot
if ! command -v certbot &> /dev/null; then
    log "Установка Certbot..."
    
    if command -v apt &> /dev/null; then
        sudo apt update
        sudo apt install -y certbot python3-certbot-nginx
    elif command -v yum &> /dev/null; then
        sudo yum install -y certbot python3-certbot-nginx
    else
        error "Неподдерживаемая система пакетов"
    fi
fi

# Получение сертификата
log "Получение SSL сертификата..."
sudo certbot --nginx -d $DOMAIN -d www.$DOMAIN --email $EMAIL --agree-tos --non-interactive

# Проверка автоматического обновления
log "Настройка автоматического обновления сертификата..."
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer

# Проверка конфигурации
log "Проверка конфигурации Nginx..."
sudo nginx -t

# Перезапуск Nginx
log "Перезапуск Nginx..."
sudo systemctl reload nginx

log "✅ SSL сертификат успешно настроен!"
log "Ваш сайт доступен по адресу: https://$DOMAIN"

# Проверка сертификата
log "Проверка сертификата..."
if curl -s https://$DOMAIN > /dev/null; then
    log "✅ HTTPS работает корректно"
else
    warn "⚠️  Проблемы с HTTPS. Проверьте конфигурацию"
fi