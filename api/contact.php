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

// Получаем данные
$post_data = cleanInput($_POST);

// Валидация обязательных полей
$required_fields = ['company', 'contact_person', 'email', 'phone'];
foreach ($required_fields as $field) {
    if (empty($post_data[$field])) {
        $mailer->jsonResponse(false, "Поле {$field} обязательно для заполнения");
    }
}

if (!validateEmail($post_data['email'])) {
    $mailer->jsonResponse(false, "Некорректный email адрес");
}

if (!validatePhone($post_data['phone'])) {
    $mailer->jsonResponse(false, "Некорректный номер телефона");
}

// Определяем тип услуги
$service_type = 'Не указана';
if (!empty($post_data['service_type'])) {
    $service_types = array(
        'audit' => 'VE-Экспресс аудит',
        'full' => 'VE-Полное сопровождение',
        'corporate' => 'Корпоративный VE',
        'training' => 'Обучение в академии VE'
    );
    $service_type = isset($service_types[$post_data['service_type']]) 
        ? $service_types[$post_data['service_type']] 
        : $post_data['service_type'];
}

// Обработка загруженного файла
$file_info = '';
if (isset($_FILES['file']) && $_FILES['file']['error'] === UPLOAD_ERR_OK) {
    $file = $_FILES['file'];
    $max_size = 20 * 1024 * 1024; // 20 MB
    
    if ($file['size'] > $max_size) {
        $mailer->jsonResponse(false, "Файл слишком большой. Максимальный размер: 20 МБ");
    }
    
    $allowed_types = ['application/pdf', 'application/msword', 
                     'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                     'application/vnd.ms-excel', 
                     'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                     'application/acad', 'image/vnd.dwg'];
    $file_type = mime_content_type($file['tmp_name']);
    
    if (!in_array($file_type, $allowed_types)) {
        $mailer->jsonResponse(false, "Недопустимый тип файла. Разрешены: PDF, DOC, DOCX, XLS, XLSX, DWG");
    }
    
    // Сохраняем файл во временную директорию
    $upload_dir = dirname(__FILE__) . '/uploads/';
    if (!file_exists($upload_dir)) {
        mkdir($upload_dir, 0755, true);
    }
    
    $file_name = 'contact_' . date('Ymd_His') . '_' . preg_replace('/[^A-Za-z0-9\.\-]/', '_', $file['name']);
    $file_path = $upload_dir . $file_name;
    
    if (move_uploaded_file($file['tmp_name'], $file_path)) {
        $file_info = "Прикреплен файл: {$file['name']} (" . round($file['size'] / 1024 / 1024, 2) . " МБ)";
    }
}

// Подготавливаем данные для письма
$form_data = array(
    '📞 КОНТАКТНАЯ ИНФОРМАЦИЯ' => array(
        'Компания' => $post_data['company'],
        'Контактное лицо' => $post_data['contact_person'],
        'Email' => $post_data['email'],
        'Телефон' => $post_data['phone'],
        'Интересующая услуга' => $service_type
    ),
    '📋 ОПИСАНИЕ ПРОЕКТА' => array(
        'Сообщение' => !empty($post_data['message']) ? $post_data['message'] : 'Не указано'
    )
);

if ($file_info) {
    $form_data['📎 ПРИКРЕПЛЕННЫЙ ФАЙЛ'] = array('Файл' => $file_info);
}

$form_data['📧 РЕКОМЕНДАЦИЯ'] = array(
    'Действие' => 'ОТВЕТИТЬ НА EMAIL',
    'Приоритет' => 'НОРМАЛЬНЫЙ',
    'Время ответа' => 'В течение 24 часов'
);

// Логируем заявку
logSubmission('Контактная форма', $form_data);

// Формируем и отправляем письмо
$subject = 'КОНТАКТНАЯ ФОРМА - ответить на почту';
$message = $mailer->buildHtmlMessage('КОНТАКТНАЯ ЗАЯВКА С САЙТА', $form_data, 'Общая контактная форма', 'medium');

if ($mailer->send($subject, $message)) {
    // Отправляем автоответ клиенту
    $client_subject = 'Заявка с сайта Value Engineering принята';
    $client_message = $mailer->buildHtmlMessage('Ваша заявка принята', array(
        '✅ Подтверждение получения' => array(
            'Номер заявки' => 'CONTACT-' . date('YmdHis'),
            'Дата получения' => date('d.m.Y H:i:s'),
            'Статус' => 'Получена'
        ),
        '📞 Что дальше?' => array(
            '1. Наш специалист свяжется с вами в течение 24 часов',
            '2. Мы подготовим ответ на ваш запрос',
            '3. Если вопрос срочный, звоните: +7 (991) 074-58-48'
        ),
        '💼 Наши контакты' => array(
            'Телефон' => '+7 (991) 074-58-48',
            'Email' => 'contact@ve-engineering.ru',
            'Адрес' => 'Санкт-Петербург, Шкиперский проток, д. 20'
        )
    ), 'Подтверждение получения заявки', 'low');
    
    $mailer->send($client_subject, $client_message, $post_data['email']);
    
    $mailer->jsonResponse(true, 'Сообщение успешно отправлено! Мы ответим вам в течение 24 часов.', array(
        'request_id' => 'CONTACT-' . date('YmdHis'),
        'email_sent' => $post_data['email']
    ));
} else {
    $mailer->jsonResponse(false, 'Ошибка при отправке сообщения. Пожалуйста, попробуйте позже или свяжитесь с нами по телефону.');
}
?>