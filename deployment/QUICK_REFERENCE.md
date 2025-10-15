# 🚀 Краткий справочник AutoService CRM

## ⚡ Быстрая установка

```bash
# 1. Подготовка
apt update && apt upgrade -y
git clone https://github.com/YOUR_USERNAME/auto-service-crm.git
cd auto-service-crm

# 2. Установка (автоматически получает root права)
./deployment/install.sh                    # Базовая
DOMAIN=yourdomain.com ./deployment/install.sh  # С доменом

# 3. Проверка
autoservice-crm-ctl status
```

## 🔧 Основные команды

### Управление сервисом
```bash
autoservice-crm-ctl start      # Запуск
autoservice-crm-ctl stop       # Остановка  
autoservice-crm-ctl restart    # Перезапуск
autoservice-crm-ctl status     # Статус
autoservice-crm-ctl logs       # Логи
```

### Мониторинг
```bash
sudo /opt/autoservice-crm/deployment/scripts/monitor.sh           # Проверка
sudo /opt/autoservice-crm/deployment/scripts/monitor.sh status    # Подробный статус
sudo /opt/autoservice-crm/deployment/scripts/monitor.sh recovery  # Автовосстановление
```

### Резервное копирование
```bash
sudo /opt/autoservice-crm/deployment/scripts/backup.sh            # Создать бэкап
sudo ls -la /var/backups/autoservice-crm/                         # Список бэкапов
```

## 🔐 SSL и домен

```bash
# Настройка SSL
sudo /opt/autoservice-crm/deployment/scripts/setup-ssl.sh yourdomain.com your@email.com

# Проверка домена
nslookup yourdomain.com
```

## 🔍 Диагностика

### Проверка статуса
```bash
systemctl status autoservice-crm-api nginx
netstat -tlnp | grep -E ':(80|443|5000)'
ufw status
```

### Логи
```bash
journalctl -u autoservice-crm-api -f           # Логи приложения
tail -f /var/log/nginx/autoservice-crm_error.log  # Логи Nginx
journalctl -xe                                 # Системные логи
```

### Ресурсы
```bash
df -h        # Диск
free -h      # Память
top          # Процессы
```

## 🚨 Частые проблемы

### Сайт не открывается
```bash
# Проверить сервисы
autoservice-crm-ctl status
systemctl status nginx

# Проверить порты
ufw allow 80/tcp
ufw allow 443/tcp

# Перезапустить
autoservice-crm-ctl restart
systemctl restart nginx
```

### 502 Bad Gateway
```bash
autoservice-crm-ctl restart
autoservice-crm-ctl logs
```

### Permission denied
```bash
chmod +x deployment/install.sh
chown -R autoservice:autoservice /opt/autoservice-crm/
```

## 📁 Важные файлы и папки

```
/opt/autoservice-crm/                    # Основная папка
├── .env                                 # Конфигурация
├── data/crm.db                          # База данных
└── deployment/scripts/                  # Скрипты

/etc/nginx/sites-available/autoservice-crm    # Конфиг Nginx
/etc/systemd/system/autoservice-crm-api.service # Systemd сервис
/var/backups/autoservice-crm/                  # Бэкапы
```

## 🔄 Обновление

```bash
cd /opt/autoservice-crm
sudo git pull origin main
sudo npm ci --production
sudo npm run build
sudo systemctl restart autoservice-crm-api
```

## 📋 Переменные установки

```bash
DOMAIN=yourdomain.com          # Ваш домен
PORT=5000                      # Порт API (по умолчанию 5000)
CLIENT_PORT=3000               # Порт клиента (по умолчанию 3000)
```

## 🛡️ Безопасность

### Файрвол
```bash
# Ubuntu/Debian
ufw allow ssh
ufw allow 'Nginx Full'
ufw enable

# CentOS/RHEL  
firewall-cmd --permanent --add-service=ssh
firewall-cmd --permanent --add-service=http
firewall-cmd --permanent --add-service=https
firewall-cmd --reload
```

### Пользователи
```bash
passwd root                    # Смена пароля root
adduser newuser               # Новый пользователь
usermod -aG sudo newuser      # Права sudo
```

## 📖 Документация

- 🔰 [BEGINNER_GUIDE.md](BEGINNER_GUIDE.md) - Для новичков
- 📸 [SCREENSHOTS_GUIDE.md](SCREENSHOTS_GUIDE.md) - С картинками  
- 📚 [README.md](README.md) - Полная документация

## 📞 Помощь

1. **Диагностика:**
   ```bash
   autoservice-crm-ctl status > status.log
   autoservice-crm-ctl logs > logs.log
   sudo /opt/autoservice-crm/deployment/scripts/monitor.sh > monitor.log
   ```

2. **Информация о системе:**
   ```bash
   cat /etc/os-release
   uname -a
   df -h && free -h
   ```

3. **Отправить логи разработчику**

---
**Сохраните эту страницу в закладки для быстрого доступа! 🔖**