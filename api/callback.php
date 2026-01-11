<?php
require_once 'mailer.php';

error_reporting(E_ALL);
ini_set('display_errors', 1);

$mailer = new VEMailer();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $mailer->jsonResponse(false, 'Метод не поддерживается');
}

$input = file_get_contents('php://input');
$post_data = json_decode($input, true);

if (!$post_data) {
    $post_data = $_POST;
}

$post_data = cleanInput($post_data);

// Валидация
if (empty($post_data['name'])) {
    $mailer->jsonResponse(false, "Пожалуйста, введите ваше имя");
}

if (empty($post_data['phone'])) {
    $mailer->jsonResponse(false, "Пожалуйста, введите номер телефона");
}

if (!validatePhone($post_data['phone'])) {
    $mailer->jsonResponse(false, "Некорректный номер телефона");
}

// Подготавливаем данные для письма
$form_data = array(
    '📞 ОБРАТНЫЙ ЗВОНОК' => array(
        'Имя' => $post_data['name'],
        'Телефон' => $post_data['phone'],
        'Дата' => date('d.m.Y H:i:s'),
        'Источник' => 'Виджет обратного звонка'
    ),
    '⚡ РЕКОМЕНДАЦИЯ' => array(
        'Действие' => 'ПЕРЕЗВОНИТЬ КЛИЕНТУ В ТЕЧЕНИЕ 30 МИНУТ',
        'Приоритет' => 'ВЫСОКИЙ',
        'Время звонка' => 'Сразу при получении'
    )
);

// Логируем
logSubmission('Обратный звонок', $form_data);

// Формируем и отправляем письмо
$subject = 'ОБРАТНЫЙ ЗВОНОК - срочно перезвонить';
$message = $mailer->buildHtmlMessage('ЗАЯВКА НА ОБРАТНЫЙ ЗВОНОК', $form_data, 'Виджет обратного звонка', 'high');

if ($mailer->send($subject, $message)) {
    $mailer->jsonResponse(true, 'Заявка на обратный звонок принята! Мы перезвоним вам в течение 30 минут.', array(
        'request_id' => 'CALLBACK-' . date('YmdHis')
    ));
} else {
    $mailer->jsonResponse(false, 'Ошибка при отправке заявки. Пожалуйста, попробуйте позже или свяжитесь с нами по телефону.');
}
?>