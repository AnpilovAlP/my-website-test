<?php
require_once 'mailer.php';

// Включить вывод ошибок для отладки
error_reporting(E_ALL);
ini_set('display_errors', 1);

$mailer = new VEMailer();

// Проверяем метод запроса
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $mailer->jsonResponse(false, 'Метод не поддерживается');
}

// Валидация
if (empty($_POST['name']) || empty($_POST['email']) || empty($_POST['phone'])) {
    $mailer->jsonResponse(false, "Все поля (имя, email, телефон) обязательны для заполнения");
}

if (!validateEmail($_POST['email'])) {
    $mailer->jsonResponse(false, "Некорректный email адрес");
}

if (!validatePhone($_POST['phone'])) {
    $mailer->jsonResponse(false, "Некорректный номер телефона");
}

// Обработка файла
if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    $mailer->jsonResponse(false, "Файл не был загружен или произошла ошибка");
}

$file = $_FILES['file'];
$max_size = 20 * 1024 * 1024; // 20 MB

if ($file['size'] > $max_size) {
    $mailer->jsonResponse(false, "Файл слишком большой. Максимальный размер: 20 МБ");
}

$allowed_types = ['application/pdf', 'application/msword', 
                 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                 'application/vnd.ms-excel', 
                 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                 'application/acad', 'image/vnd.dwg', 'image/x-dwg'];
$file_type = mime_content_type($file['tmp_name']);

if (!in_array($file_type, $allowed_types)) {
    $mailer->jsonResponse(false, "Недопустимый тип файла. Разрешены: PDF, DOC, DOCX, XLS, XLSX, DWG");
}

// Сохраняем файл
$upload_dir = dirname(__FILE__) . '/uploads/';
if (!file_exists($upload_dir)) {
    mkdir($upload_dir, 0755, true);
}

$original_name = $file['name'];
$file_extension = pathinfo($original_name, PATHINFO_EXTENSION);
$safe_name = preg_replace('/[^A-Za-z0-9\.\-]/', '_', $original_name);
$file_name = 'upload_' . date('Ymd_His') . '_' . $safe_name;
$file_path = $upload_dir . $file_name;

if (!move_uploaded_file($file['tmp_name'], $file_path)) {
    $mailer->jsonResponse(false, "Ошибка при сохранении файла на сервере");
}

$file_size_mb = round($file['size'] / 1024 / 1024, 2);

// Подготавливаем данные для письма
$form_data = array(
    '📧 ИНФОРМАЦИЯ О КЛИЕНТЕ' => array(
        'Имя' => cleanInput($_POST['name']),
        'Email' => cleanInput($_POST['email']),
        'Телефон' => cleanInput($_POST['phone'])
    ),
    '📎 ЗАГРУЖЕННЫЙ ФАЙЛ' => array(
        'Имя файла' => $original_name,
        'Тип файла' => $file_type,
        'Размер' => $file_size_mb . ' МБ',
        'Дата загрузки' => date('d.m.Y H:i:s'),
        'Файл сохранен как' => $file_name
    ),
    '🚀 РЕКОМЕНДАЦИЯ' => array(
        'Действие' => 'ПРОАНАЛИЗИРОВАТЬ ФАЙЛ И ОТВЕТИТЬ',
        'Приоритет' => 'ВЫСОКИЙ',
        'Время ответа' => 'В течение 24 часов'
    )
);

// Логируем загрузку файла
logSubmission('Загрузка файла', $form_data);

// Формируем и отправляем письмо
$subject = 'ЗАГРУЗКА ФАЙЛА - нужен анализ';
$message = $mailer->buildHtmlMessage('ЗАГРУЖЕН ФАЙЛ ДЛЯ АНАЛИЗА VE', $form_data, 'Загрузка файла с контактов', 'high');

if ($mailer->send($subject, $message)) {
    // Отправляем подтверждение клиенту
    $confirmation_subject = 'Файл загружен для анализа VE';
    $confirmation_message = $mailer->buildHtmlMessage('Ваш файл успешно загружен', array(
        '✅ Подтверждение загрузки' => array(
            'Файл' => $original_name,
            'Размер' => $file_size_mb . ' МБ',
            'Дата загрузки' => date('d.m.Y H:i:s'),
            'Статус' => 'Принят к анализу'
        ),
        '📊 Что дальше?' => array(
            '1. Наши эксперты проанализируют ваш файл',
            '2. Мы подготовим предварительный расчет экономии',
            '3. Свяжемся с вами в течение 24 часов'
        ),
        '💼 Наши контакты' => array(
            'Телефон' => '+7 (991) 074-58-48',
            'Email' => 'contact@ve-engineering.ru',
            'Для срочных вопросов' => 'Звоните в рабочее время'
        )
    ), 'Подтверждение загрузки файла', 'low');
    
    $mailer->send($confirmation_subject, $confirmation_message, cleanInput($_POST['email']));
    
    $mailer->jsonResponse(true, 'Файл успешно загружен! Мы проанализируем его и свяжемся с вами в течение 24 часов.', array(
        'file_name' => $original_name,
        'file_size' => $file_size_mb . ' МБ',
        'upload_time' => date('d.m.Y H:i:s'),
        'email_sent' => cleanInput($_POST['email'])
    ));
} else {
    $mailer->jsonResponse(false, 'Ошибка при отправке файла. Пожалуйста, попробуйте позже или свяжитесь с нами по телефону.');
}
?>