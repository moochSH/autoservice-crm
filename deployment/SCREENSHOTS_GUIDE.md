# 📸 Визуальное руководство по установке AutoService CRM

Эта инструкция содержит скриншоты и описания экранов, которые вы увидите во время установки.

## 🎥 Видео-инструкции

### Полное видео установки
*[Здесь будет ссылка на видео с полной установкой от начала до конца]*

### Короткие видео по разделам
- 📹 [Подключение к VPS через SSH](link-to-video)
- 📹 [Запуск скрипта установки](link-to-video)  
- 📹 [Проверка работы системы](link-to-video)
- 📹 [Первое использование CRM](link-to-video)

## 📱 Покупка и настройка VPS

### DigitalOcean
```
1. Зарегистрируйтесь на digitalocean.com
2. Выберите "Create Droplet"
3. Выберите Ubuntu 22.04 LTS
4. Выберите план $6/month (Basic)
5. Выберите регион (ближайший к вам)
6. Создайте SSH ключ или используйте пароль
7. Нажмите "Create Droplet"
```

**Что вы увидите после создания:**
```
Droplet Name: ubuntu-s-1vcpu-1gb-fra1-01
IP Address: 137.184.XX.XX
Username: root
Password: [отправлен на email]
```

### Vultr
```
1. Зарегистрируйтесь на vultr.com
2. Нажмите "Deploy New Instance"
3. Choose Server: Cloud Compute
4. Server Location: выберите ближайший
5. Server Image: Ubuntu 22.04 LTS x64
6. Server Size: $6/month (1 vCPU, 1GB RAM)
7. Deploy Now
```

## 🔑 Подключение по SSH

### Windows (PuTTY)

**Экран PuTTY Configuration:**
```
┌─ PuTTY Configuration ─────────────────┐
│ Session                               │
│ ┌─ Basic options ──────────────────┐  │
│ │ Host Name: 137.184.XX.XX         │  │
│ │ Port: 22                         │  │
│ │ Connection type: ● SSH           │  │
│ └──────────────────────────────────┘  │
│ [Open] [Cancel]                       │
└───────────────────────────────────────┘
```

**При первом подключении увидите:**
```
┌─ PuTTY Security Alert ────────────────┐
│ The server's host key is not cached   │
│ in the registry. You have no          │
│ guarantee that the server is the      │
│ computer you think it is.             │
│                                       │
│ [Yes] [No] [Cancel]                   │
└───────────────────────────────────────┘
```
**Нажмите "Yes"**

### Windows Terminal / Mac / Linux

**Команда подключения:**
```bash
ssh root@137.184.XX.XX
```

**Первое подключение:**
```
The authenticity of host '137.184.XX.XX' can't be established.
ECDSA key fingerprint is SHA256:abcd1234...
Are you sure you want to continue connecting (yes/no/[fingerprint])? yes
```
**Напишите: `yes`**

**Запрос пароля:**
```
root@137.184.XX.XX's password: [введите пароль]
```
*Пароль не отображается при вводе - это нормально!*

## 🖥️ Экраны установки

### Обновление системы

**После команды `apt update`:**
```
Hit:1 http://mirrors.digitalocean.com/ubuntu jammy InRelease
Get:2 http://mirrors.digitalocean.com/ubuntu jammy-updates InRelease [119 kB]
Get:3 http://mirrors.digitalocean.com/ubuntu jammy-backports InRelease [107 kB]
...
Reading package lists... Done
```

**После команды `apt upgrade -y`:**
```
Reading package lists... Done
Building dependency tree... Done
Reading state information... Done
Calculating upgrade... Done
The following packages will be upgraded:
  base-files curl libcurl3-gnutls libcurl4 ...
42 upgraded, 0 newly installed, 0 to remove...
```

### Загрузка проекта

**После команды `git clone`:**
```
Cloning into 'auto-service-crm'...
remote: Enumerating objects: 245, done.
remote: Counting objects: 100% (245/245), done.
remote: Compressing objects: 100% (156/156), done.
remote: Total 245 (delta 78), reused 234 (delta 67)
Receiving objects: 100% (245/245), 2.1 MiB | 15.2 MiB/s, done.
Resolving deltas: 100% (78/78), done.
```

### Запуск установки

**Команда запуска:**
```bash
sudo ./deployment/install.sh
```

**Начало установки:**
```
🚀 AutoService CRM - Автоматическая установка на VPS
================================================

✅ Проверка прав root...
✅ Определение операционной системы: Ubuntu 22.04.3 LTS
✅ Настройка переменных приложения...

📦 Установка базовых пакетов...
```

**Установка Node.js:**
```
📦 Установка Node.js 20 LTS...
  ✅ Добавление репозитория NodeSource...
  ✅ Установка Node.js и npm...
  ✅ Node.js v20.9.0 установлен
  ✅ npm v10.1.0 установлен
```

**Создание пользователя:**
```
👤 Создание пользователя autoservice...
  ✅ Пользователь autoservice создан
  ✅ Права на директорию установлены
```

**Установка зависимостей:**
```
📦 Установка зависимостей проекта...
  npm WARN deprecated inflight@1.0.6: This module is not supported...
  added 847 packages in 45s
  ✅ Зависимости установлены
```

**Сборка приложения:**
```
🔨 Сборка приложения...
  ✅ TypeScript скомпилирован
  ✅ Frontend собран (Vite)
  ✅ Приложение готово к запуску
```

**Настройка сервисов:**
```
⚙️  Настройка системных сервисов...
  ✅ Systemd сервис создан
  ✅ Nginx настроен
  ✅ Файрвол настроен (UFW)
  ✅ Fail2ban настроен
```

**Завершение:**
```
🎉 УСТАНОВКА ЗАВЕРШЕНА УСПЕШНО!

📋 Информация о системе:
   Приложение: http://137.184.XX.XX
   Статус: autoservice-crm-ctl status
   Логи: autoservice-crm-ctl logs
   Конфигурация: /opt/autoservice-crm/.env

🔧 Управление:
   Запуск: autoservice-crm-ctl start
   Остановка: autoservice-crm-ctl stop
   Перезапуск: autoservice-crm-ctl restart

⚡ Система готова к использованию!
```

## 🌐 Проверка в браузере

### Успешная установка

**Откройте браузер и перейдите на ваш IP или домен. Вы увидите:**

```
┌────────────────────────────────────────────┐
│ AutoService CRM                      [≡]   │
├────────────────────────────────────────────┤
│                                            │
│  📊 Панель управления                      │
│                                            │
│  ┌─────────────┐ ┌─────────────┐ ┌────────┐│
│  │ Клиенты     │ │ Заказы      │ │ Услуги ││
│  │     25      │ │     8       │ │   15   ││
│  └─────────────┘ └─────────────┘ └────────┘│
│                                            │
│  📈 Последняя активность                   │
│  • Новый клиент: Иван Петров              │
│  • Заказ завершен: Замена масла           │
│  • Запись на завтра: Диагностика          │
│                                            │
└────────────────────────────────────────────┘
```

### Если что-то не работает

**Ошибка 502 Bad Gateway:**
```
┌────────────────────────────────────────────┐
│                                            │
│              502 Bad Gateway               │
│                                            │
│              nginx/1.18.0                  │
│                                            │
└────────────────────────────────────────────┘
```
*Решение: проверьте статус API сервиса*

**Connection refused:**
```
┌────────────────────────────────────────────┐
│ This site can't be reached                 │
│                                            │
│ 137.184.XX.XX refused to connect.         │
│                                            │
│ • Check if there is a typo                │
│ • Check your firewall settings            │
│                                            │
└────────────────────────────────────────────┘
```
*Решение: проверьте файрвол и статус Nginx*

## 🔧 Команды диагностики

### Проверка статуса

**Команда:**
```bash
autoservice-crm-ctl status
```

**Успешный результат:**
```
🟢 AutoService CRM Status
========================
API Service: ● active (running) since Mon 2024-01-15 10:30:45 UTC; 5min ago
Nginx: ● active (running) since Mon 2024-01-15 10:30:40 UTC; 5min ago
Database: ✅ Available (/opt/autoservice-crm/data/crm.db)
Disk Usage: 15% used
Memory Usage: 45%
```

**Если есть проблемы:**
```
🔴 AutoService CRM Status
========================
API Service: ● failed (Result: exit-code) since Mon 2024-01-15 10:35:12 UTC; 2min ago
Nginx: ● active (running) since Mon 2024-01-15 10:30:40 UTC; 7min ago
Database: ❌ Not accessible
Disk Usage: 15% used
Memory Usage: 45%
```

### Просмотр логов

**Команда:**
```bash
autoservice-crm-ctl logs
```

**Нормальные логи:**
```
Jan 15 10:30:45 server autoservice-crm[1234]: 🚀 Server starting...
Jan 15 10:30:46 server autoservice-crm[1234]: 📊 Database connected: /opt/autoservice-crm/data/crm.db
Jan 15 10:30:46 server autoservice-crm[1234]: 🌐 Server running on port 5000
Jan 15 10:30:46 server autoservice-crm[1234]: ✅ API ready at http://localhost:5000
```

**Логи с ошибками:**
```
Jan 15 10:35:12 server autoservice-crm[1234]: ❌ Error: ENOENT: no such file or directory
Jan 15 10:35:12 server autoservice-crm[1234]: ❌ Failed to connect to database
Jan 15 10:35:12 server autoservice-crm[1234]: 🔄 Process exiting with code 1
```

## 📱 Первое использование

### Главная страница

После успешной установки вы увидите главную страницу с разделами:

1. **📊 Панель управления** - статистика и обзор
2. **👥 Клиенты** - управление клиентской базой  
3. **🚗 Автомобили** - база автомобилей
4. **🛠️ Услуги** - каталог услуг
5. **📋 Заказы** - управление заказами
6. **📅 Календарь** - записи и планирование

### Добавление первого клиента

**Шаг 1: Перейдите в раздел "Клиенты"**
**Шаг 2: Нажмите "Добавить клиента"**
**Шаг 3: Заполните форму:**

```
┌─ Добавить клиента ──────────────────────┐
│ Имя: [Иван                    ]         │
│ Фамилия: [Петров               ]         │
│ Телефон: [+7 (999) 123-45-67   ]         │
│ Email: [ivan@example.com       ]         │
│ Адрес: [ул. Ленина, 123        ]         │
│                                         │
│ [Отмена] [Сохранить]                    │
└─────────────────────────────────────────┘
```

## 🔐 Настройка SSL (HTTPS)

### Если у вас есть домен

**Команда:**
```bash
sudo /opt/autoservice-crm/deployment/scripts/setup-ssl.sh yourdomain.com your@email.com
```

**Процесс получения сертификата:**
```
🔐 Настройка SSL сертификата для yourdomain.com
===============================================

✅ Проверка домена...
✅ Установка Certbot...
🔄 Получение сертификата Let's Encrypt...

Saving debug log to /var/log/letsencrypt/letsencrypt.log
Requesting a certificate for yourdomain.com

Successfully received certificate.
Certificate is saved at: /etc/letsencrypt/live/yourdomain.com/fullchain.pem
Key is saved at:         /etc/letsencrypt/live/yourdomain.com/privkey.pem

✅ SSL сертификат установлен
✅ Nginx перенастроен для HTTPS
✅ Автопродление настроено

🎉 Ваш сайт теперь доступен по https://yourdomain.com
```

### После установки SSL

Ваш сайт будет доступен по HTTPS с зеленым замочком в браузере:

```
🔒 https://yourdomain.com
```

## 🚨 Типичные ошибки и решения

### "Permission denied"

**Ошибка:**
```
bash: ./deployment/install.sh: Permission denied
```

**Решение:**
```bash
chmod +x deployment/install.sh
```

### "Node.js not found"

**Ошибка:**
```
/usr/bin/env: 'node': No such file or directory
```

**Решение:**
```bash
sudo apt update
sudo apt install -y nodejs npm
```

### "Port 80 already in use"

**Ошибка:**
```
nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address already in use)
```

**Решение:**
```bash
sudo systemctl stop apache2
sudo systemctl disable apache2
sudo systemctl restart nginx
```

---

**📞 Нужна помощь?**

Если у вас возникли проблемы:
1. Сделайте скриншот ошибки
2. Сохраните логи: `autoservice-crm-ctl logs > logs.txt`
3. Отправьте разработчику или в техподдержку

*Эта визуальная инструкция создана для максимального удобства установки!* 🎯