# 🚀 Развертывание AutoService CRM на VPS

Это руководство поможет вам развернуть AutoService CRM на вашем VPS сервере с помощью автоматического скрипта установки.

## 📋 Требования

### Операционные системы
- Ubuntu 20.04+ (рекомендуется Ubuntu 22.04 LTS)
- CentOS 8+ / Rocky Linux 8+ / AlmaLinux 8+
- Debian 11+

### Аппаратные требования
- **CPU**: 1+ ядер (рекомендуется 2+ ядра)
- **RAM**: 1+ GB (рекомендуется 2+ GB)
- **Диск**: 5+ GB свободного места
- **Сеть**: Доступ в интернет для скачивания пакетов

### Предварительные требования
- Root доступ или пользователь с sudo правами
- Доменное имя (необязательно, можно использовать IP)
- Открытые порты: 80 (HTTP), 443 (HTTPS), 22 (SSH)

## 🎯 Быстрая установка

### 1. Подготовка сервера

Подключитесь к серверу и обновите систему:

```bash
# Для Ubuntu/Debian
sudo apt update && sudo apt upgrade -y

# Для CentOS/RHEL
sudo yum update -y
```

### 2. Загрузка проекта

Загрузите проект на сервер:

```bash
# Клонирование через Git
git clone https://github.com/yourusername/auto-service-crm.git
cd auto-service-crm

# Или загрузка архива
wget https://github.com/yourusername/auto-service-crm/archive/main.zip
unzip main.zip
cd auto-service-crm-main
```

### 3. Запуск автоматической установки

Запустите скрипт установки:

```bash
# Базовая установка (домен: localhost)
./deployment/install.sh

# Установка с указанием домена
DOMAIN=yourdomain.com ./deployment/install.sh

# Установка с настройкой портов
DOMAIN=yourdomain.com PORT=5000 CLIENT_PORT=3000 ./deployment/install.sh
```

**⚡ Автоматические root права:** Скрипт автоматически запросит sudo права при необходимости.

**Переменные окружения:**
- `DOMAIN` - ваш домен (по умолчанию: localhost)
- `PORT` - порт API сервера (по умолчанию: 5000)
- `CLIENT_PORT` - порт клиента (по умолчанию: 3000)

### 4. Проверка установки

После установки проверьте статус:

```bash
# Проверка сервисов
autoservice-crm-ctl status

# Проверка логов
autoservice-crm-ctl logs

# Мониторинг
sudo /opt/autoservice-crm/deployment/scripts/monitor.sh
```

Откройте браузер и перейдите на `http://ваш-домен` или `http://IP-адрес`.

## 🔧 Управление сервисом

### Команды управления

```bash
# Запуск
autoservice-crm-ctl start

# Остановка
autoservice-crm-ctl stop

# Перезапуск
autoservice-crm-ctl restart

# Статус
autoservice-crm-ctl status

# Просмотр логов в реальном времени
autoservice-crm-ctl logs
```

### Файлы и директории

```
/opt/autoservice-crm/          # Основная директория приложения
├── server/                    # Backend код
├── dist/client/               # Frontend (собранные файлы)
├── data/                      # База данных SQLite
├── logs/                      # Логи приложения
├── .env                       # Конфигурация
└── deployment/                # Скрипты развертывания

/etc/systemd/system/           # Systemd сервисы
├── autoservice-crm-api.service

/etc/nginx/sites-available/    # Nginx конфигурация
├── autoservice-crm

/var/log/nginx/                # Логи Nginx
├── autoservice-crm_access.log
└── autoservice-crm_error.log
```

## 🔐 Настройка SSL сертификата

### Автоматическая настройка с Let's Encrypt

```bash
# Настройка SSL для вашего домена
sudo ./deployment/scripts/setup-ssl.sh yourdomain.com admin@yourdomain.com
```

### Ручная настройка

1. Получите SSL сертификат от любого провайдера
2. Поместите файлы в `/etc/ssl/`
3. Обновите конфигурацию Nginx в `/etc/nginx/sites-available/autoservice-crm`

## 📊 Мониторинг и обслуживание

### Скрипт мониторинга

```bash
# Полная проверка системы
sudo ./deployment/scripts/monitor.sh

# Показать детальный статус
sudo ./deployment/scripts/monitor.sh status

# Автоматическое восстановление сервисов
sudo ./deployment/scripts/monitor.sh recovery
```

### Резервное копирование

```bash
# Создание резервной копии
sudo ./deployment/scripts/backup.sh

# Просмотр бэкапов
sudo ls -la /var/backups/autoservice-crm/
```

### Настройка автоматического резервного копирования

Добавьте в crontab:

```bash
sudo crontab -e

# Добавьте строку для ежедневного бэкапа в 2:00
0 2 * * * /opt/autoservice-crm/deployment/scripts/backup.sh

# Мониторинг каждые 5 минут
*/5 * * * * /opt/autoservice-crm/deployment/scripts/monitor.sh >/dev/null 2>&1
```

## 🔍 Диагностика проблем

### Проверка логов

```bash
# Логи приложения
sudo journalctl -u autoservice-crm-api -f

# Логи Nginx
sudo tail -f /var/log/nginx/autoservice-crm_error.log

# Системные логи
sudo journalctl -f
```

### Частые проблемы

#### 1. Сервис не запускается

```bash
# Проверка статуса
sudo systemctl status autoservice-crm-api

# Проверка конфигурации
sudo nginx -t

# Проверка портов
sudo netstat -tlnp | grep :5000
```

#### 2. База данных недоступна

```bash
# Проверка файла БД
ls -la /opt/autoservice-crm/data/crm.db

# Проверка прав доступа
sudo chown autoservice:autoservice /opt/autoservice-crm/data/crm.db
```

#### 3. Недостаточно места на диске

```bash
# Проверка места
df -h

# Очистка логов
sudo journalctl --vacuum-time=7d

# Удаление старых бэкапов
sudo find /var/backups/autoservice-crm/ -name "*.gz" -mtime +30 -delete
```

## 🔧 Настройка производительности

### Оптимизация Nginx

Для высоконагруженных сайтов отредактируйте `/etc/nginx/nginx.conf`:

```nginx
worker_processes auto;
worker_connections 1024;

gzip on;
gzip_comp_level 6;
gzip_types text/plain text/css application/json application/javascript;

client_max_body_size 10M;
```

### Оптимизация базы данных

```bash
# Анализ размера БД
sqlite3 /opt/autoservice-crm/data/crm.db "VACUUM;"
sqlite3 /opt/autoservice-crm/data/crm.db "ANALYZE;"
```

## 📈 Обновление приложения

### Автоматическое обновление

```bash
cd /opt/autoservice-crm
sudo git pull origin main
sudo npm ci --production
sudo npm run build
sudo systemctl restart autoservice-crm-api
```

### Ручное обновление

1. Сделайте резервную копию
2. Загрузите новую версию
3. Остановите сервис
4. Замените файлы
5. Установите зависимости
6. Запустите сервис

## 🛡️ Безопасность

### Настройки файрвола

```bash
# Ubuntu/Debian (UFW)
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw enable

# CentOS/RHEL (firewalld)
sudo firewall-cmd --permanent --add-service=ssh
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
```

### Настройки Fail2ban

Конфигурация автоматически создается скриптом установки в `/etc/fail2ban/jail.local`.

### Регулярные обновления

```bash
# Настройка автоматических обновлений безопасности
sudo apt install unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

## 📖 Дополнительные руководства

### Для разных уровней пользователей

- 🔰 **[BEGINNER_GUIDE.md](BEGINNER_GUIDE.md)** - Подробная пошаговая инструкция для новичков
- 📸 **[SCREENSHOTS_GUIDE.md](SCREENSHOTS_GUIDE.md)** - Визуальное руководство со скриншотами экранов
- 🎥 **Видео-инструкции** - Ссылки на видео с демонстрацией установки

### Быстрые ссылки
- [Подключение к VPS](BEGINNER_GUIDE.md#-подключение-к-серверу)
- [Решение проблем](BEGINNER_GUIDE.md#-решение-проблем)
- [Первое использование](BEGINNER_GUIDE.md#-первое-использование-crm)
- [Визуальные примеры](SCREENSHOTS_GUIDE.md#-экраны-установки)

## 📞 Поддержка

### Получение помощи

1. Проверьте логи приложения
2. Запустите диагностику: `./deployment/scripts/monitor.sh`
3. Посмотрите [руководство для новичков](BEGINNER_GUIDE.md#-решение-проблем)
4. Создайте issue в репозитории проекта
5. Приложите вывод команд диагностики

### Полезные команды

```bash
# Информация о системе
uname -a
cat /etc/os-release

# Статус всех сервисов
sudo systemctl status autoservice-crm-api nginx

# Сетевые подключения
sudo netstat -tlnp | grep -E ':(80|443|5000)'

# Использование ресурсов
top
df -h
free -h
```

---

**Автоматическая установка создана с помощью Droid AI для максимальной надежности и простоты развертывания! 🤖**