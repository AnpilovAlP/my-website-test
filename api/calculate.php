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
$input = file_get_contents('php://input');
$post_data = json_decode($input, true);

if (!$post_data) {
    $post_data = $_POST;
}

$post_data = cleanInput($post_data);

// Валидация
$required_fields = ['name', 'email', 'phone', 'object_type'];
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

// Подготавливаем данные для письма
$form_data = array(
    '👤 ИНФОРМАЦИЯ О КЛИЕНТЕ' => array(
        'Имя' => $post_data['name'],
        'Компания' => $post_data['company'] ?? 'Не указана',
        'Email' => $post_data['email'],
        'Телефон' => $post_data['phone']
    ),
    '📊 ПАРАМЕТРЫ ПРОЕКТА' => array(
        'Тип объекта' => $post_data['object_type'],
        'Стадия проекта' => $post_data['project_stage'] ?? 'Не указана',
        'Бюджет' => $post_data['budget'] ?? 'Не указан',
        'Площадь объекта' => isset($post_data['area']) ? $post_data['area'] . ' м²' : 'Не указана'
    ),
    '📈 РЕЗУЛЬТАТЫ РАСЧЕТА' => array(
        'Экономия CAPEX' => $post_data['capex_saving'] ?? '15-22%',
        'Экономия OPEX' => $post_data['opex_saving'] ?? '25-35%'
    )
);

// Логируем заявку
logSubmission('Многошаговая форма расчета', $form_data);

// Формируем и отправляем письмо
$subject = 'РАСЧЁТ СТОИМОСТИ - нужен расчёт';
$message = $mailer->buildHtmlMessage('ЗАЯВКА НА РАСЧЁТ СТОИМОСТИ VE', $form_data, 'Многошаговая форма расчета', 'medium');

if ($mailer->send($subject, $message)) {
    // Отправляем автоответ клиенту
    $client_subject = 'Заявка на расчёт стоимости VE принята';
    $client_message = $mailer->buildHtmlMessage('Ваша заявка на расчёт стоимости принята', array(
        '✅ Подтверждение получения' => array(
            'Номер заявки' => 'VE-CALC-' . date('YmdHis'),
            'Дата' => date('d.m.Y H:i:s'),
            'Статус' => 'В обработке'
        ),
        '📞 Что дальше?' => array(
            '1. Специалист свяжется с вами в течение 24 часов',
            '2. Мы подготовим детальный расчет экономии',
            '3. Среднее время подготовки расчета: 1-2 рабочих дня'
        ),
        '💼 Наши контакты' => array(
            'Телефон' => '+7 (991) 074-58-48',
            'Email' => 'contact@ve-engineering.ru',
            'Адрес' => 'Санкт-Петербург, Шкиперский проток, д. 20'
        )
    ), 'Подтверждение заявки', 'low');
    
    $mailer->send($client_subject, $client_message, $post_data['email']);
    
    $mailer->jsonResponse(true, 'Заявка успешно отправлена! Мы свяжемся с вами в течение 24 часов с детальным расчетом.', array(
        'request_id' => 'VE-CALC-' . date('YmdHis'),
        'email_sent' => $post_data['email']
    ));
} else {
    $mailer->jsonResponse(false, 'Ошибка при отправке заявки. Пожалуйста, попробуйте позже или свяжитесь с нами по телефону.');
}
?>