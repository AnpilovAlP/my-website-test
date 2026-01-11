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
if (empty($post_data['email'])) {
    $mailer->jsonResponse(false, "Пожалуйста, введите email адрес");
}

if (!validateEmail($post_data['email'])) {
    $mailer->jsonResponse(false, "Некорректный email адрес");
}

// Подготавливаем данные для письма
$form_data = array(
    '📧 ПОДПИСКА НА РАССЫЛКУ' => array(
        'Email подписчика' => $post_data['email'],
        'Дата подписки' => date('d.m.Y H:i:s'),
        'Тип рассылки' => 'Кейсы и исследования Value Engineering',
        'Периодичность' => 'Раз в 2 недели'
    ),
    '📊 СТАТИСТИКА' => array(
        'Всего подписчиков' => 'Будет обновлено',
        'Дата следующей рассылки' => date('d.m.Y', strtotime('+2 weeks'))
    )
);

// Логируем подписку
logSubmission('Подписка на рассылку', $form_data);

// Формируем и отправляем письмо
$subject = 'НОВАЯ ПОДПИСКА НА РАССЫЛКУ';
$message = $mailer->buildHtmlMessage('НОВЫЙ ПОДПИСЧИК НА РАССЫЛКУ VE', $form_data, 'Форма подписки в подвале', 'low');

if ($mailer->send($subject, $message)) {
    // Отправляем приветственное письмо подписчику
    $welcome_subject = 'Добро пожаловать в рассылку Value Engineering!';
    $welcome_message = $mailer->buildHtmlMessage('Вы подписались на рассылку Value Engineering', array(
        '🎉 Добро пожаловать!' => array(
            'Спасибо за подписку на нашу рассылку',
            'Теперь вы будете получать самые интересные материалы',
            'Первая рассылка придет в течение 2 недель'
        ),
        '📚 Что вы будете получать?' => array(
            '1. Разборы реальных проектов оптимизации',
            '2. Новые методики Value Engineering',
            '3. Кейсы экономии CAPEX/OPEX',
            '4. Информацию о курсах и вебинарах'
        ),
        '⚙️ Настройки подписки' => array(
            'Email' => $post_data['email'],
            'Дата подписки' => date('d.m.Y H:i:s'),
            'Периодичность' => 'Раз в 2 недели',
            'Отписаться' => 'В любой момент по ссылке в письме'
        )
    ), 'Приветственное письмо', 'low');
    
    $mailer->send($welcome_subject, $welcome_message, $post_data['email']);
    
    $mailer->jsonResponse(true, 'Спасибо за подписку! Вы будете получать наши кейсы и исследования.', array(
        'subscribed' => true,
        'email' => $post_data['email'],
        'next_newsletter' => date('d.m.Y', strtotime('+2 weeks'))
    ));
} else {
    $mailer->jsonResponse(false, 'Ошибка при оформлении подписки. Пожалуйста, попробуйте позже.');
}
?>