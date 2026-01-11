<?php
/**
 * Класс для отправки писем через Reg.ru SMTP
 */
class VEMailer {
    private $smtp_host = 'smtp.hosting.reg.ru';
    private $smtp_port = 587;
    private $smtp_secure = 'tls';
    private $smtp_auth = true;
    private $smtp_username = 'contact@ve-engineering.ru';
    private $smtp_password = '26049226Fff';
    private $from_email = 'contact@ve-engineering.ru';
    private $from_name = 'Value Engineering Platform';
    private $admin_email = 'contact@ve-engineering.ru';
    
    /**
     * Отправка письма через SMTP Reg.ru
     */
    public function send($subject, $message, $to = null, $headers = array()) {
        if ($to === null) {
            $to = $this->admin_email;
        }
        
        // Добавляем стандартные заголовки
        $headers_str = "From: {$this->from_name} <{$this->from_email}>\r\n";
        $headers_str .= "Reply-To: {$this->from_email}\r\n";
        $headers_str .= "MIME-Version: 1.0\r\n";
        $headers_str .= "Content-Type: text/html; charset=UTF-8\r\n";
        $headers_str .= "X-Mailer: PHP/" . phpversion() . "\r\n";
        
        // Добавляем дополнительные заголовки
        foreach ($headers as $key => $value) {
            $headers_str .= "$key: $value\r\n";
        }
        
        // Добавляем метку времени в тему
        $subject_with_time = $subject . ' [' . date('d.m.Y H:i:s') . ']';
        
        // Настройка SMTP через php.ini
        ini_set('SMTP', $this->smtp_host);
        ini_set('smtp_port', $this->smtp_port);
        ini_set('smtp_ssl', $this->smtp_secure);
        ini_set('smtp_auth', 'true');
        ini_set('username', $this->smtp_username);
        ini_set('password', $this->smtp_password);
        ini_set('sendmail_from', $this->from_email);
        
        // Отправка письма
        return mail($to, $subject_with_time, $message, $headers_str);
    }
    
    /**
     * Формирование HTML письма
     */
    public function buildHtmlMessage($title, $data, $form_type, $priority = 'normal') {
        $priority_color = $priority === 'high' ? '#DC2626' : 
                         ($priority === 'medium' ? '#F97316' : '#10B981');
        
        $html = '<!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; background: #f5f5f5; padding: 20px; }
                .container { max-width: 800px; margin: 0 auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 0 20px rgba(0,0,0,0.1); }
                .header { background: #1E3A8A; color: white; padding: 30px; text-align: center; }
                .header h1 { margin: 0; font-size: 24px; }
                .header .form-type { display: inline-block; background: ' . $priority_color . '; padding: 5px 15px; border-radius: 20px; font-size: 14px; margin-top: 10px; }
                .content { padding: 30px; }
                .data-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                .data-table th { background: #f8fafc; text-align: left; padding: 12px 15px; font-weight: 600; border-bottom: 2px solid #e5e7eb; }
                .data-table td { padding: 12px 15px; border-bottom: 1px solid #e5e7eb; }
                .data-table tr:last-child td { border-bottom: none; }
                .priority-box { background: #fef3c7; border-left: 4px solid ' . $priority_color . '; padding: 15px; margin: 20px 0; border-radius: 0 5px 5px 0; }
                .footer { background: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #e5e7eb; }
                .action-required { background: #fee2e2; padding: 15px; border-radius: 5px; margin: 20px 0; text-align: center; font-weight: bold; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>' . htmlspecialchars($title) . '</h1>
                    <div class="form-type">Тип: ' . htmlspecialchars($form_type) . '</div>
                </div>
                <div class="content">';
        
        // Определяем приоритет и действие
        $action_text = '';
        if ($priority === 'high') {
            $action_text = '🔴 СРОЧНОЕ ДЕЙСТВИЕ: Перезвонить клиенту в течение 30 минут!';
        } elseif ($priority === 'medium') {
            $action_text = '🟡 Ответить на email в течение 24 часов';
        } else {
            $action_text = '🟢 Обработать заявку в рабочее время';
        }
        
        $html .= '<div class="priority-box">
                    <strong>Приоритет:</strong> ' . strtoupper($priority) . '<br>
                    ' . $action_text . '
                 </div>';
        
        // Добавляем данные формы
        $html .= '<table class="data-table">';
        foreach ($data as $key => $value) {
            if (is_array($value)) {
                $html .= '<tr><th colspan="2" style="background: #e5e7eb;">' . htmlspecialchars($key) . '</th></tr>';
                foreach ($value as $subkey => $subvalue) {
                    $html .= '<tr><td style="padding-left: 30px;">' . htmlspecialchars($subkey) . '</td><td>' . htmlspecialchars($subvalue) . '</td></tr>';
                }
            } else {
                $html .= '<tr><th>' . htmlspecialchars($key) . '</th><td>' . htmlspecialchars($value) . '</td></tr>';
            }
        }
        $html .= '</table>';
        
        // Контактная информация на видном месте
        $html .= '<div class="action-required">
                    <h3>📞 Контакты клиента:</h3>';
        
        if (isset($data['email'])) {
            $html .= '<p>Email: ' . htmlspecialchars($data['email']) . '</p>';
        }
        if (isset($data['phone'])) {
            $html .= '<p>Телефон: ' . htmlspecialchars($data['phone']) . '</p>';
        }
        if (isset($data['Телефон'])) {
            $html .= '<p>Телефон: ' . htmlspecialchars($data['Телефон']) . '</p>';
        }
        
        $html .= '</div>';
        
        $html .= '</div>
                <div class="footer">
                    <p>Заявка получена: ' . date('d.m.Y H:i:s') . '</p>
                    <p>IP адрес: ' . ($_SERVER['REMOTE_ADDR'] ?? 'Неизвестно') . '</p>
                    <p>Сайт: ve-engineering.ru</p>
                    <p>Обработать через: <a href="https://webmail.hosting.reg.ru/">webmail.hosting.reg.ru</a></p>
                </div>
            </div>
        </body>
        </html>';
        
        return $html;
    }
    
    /**
     * Отправка JSON ответа
     */
    public function jsonResponse($success, $message = '', $data = array()) {
        header('Content-Type: application/json; charset=utf-8');
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type');
        
        $response = array(
            'success' => $success,
            'message' => $message,
            'data' => $data
        );
        
        echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        exit;
    }
}

/**
 * Функции для работы с данными
 */
function cleanInput($data) {
    if (is_array($data)) {
        foreach ($data as $key => $value) {
            $data[$key] = cleanInput($value);
        }
        return $data;
    }
    
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
    return $data;
}

function validateEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

function validatePhone($phone) {
    $phone = preg_replace('/[^0-9]/', '', $phone);
    return strlen($phone) >= 10;
}

function logSubmission($form_type, $data) {
    $log_file = dirname(__FILE__) . '/submissions.log';
    $log_entry = date('Y-m-d H:i:s') . " | {$form_type} | " . 
                 json_encode($data, JSON_UNESCAPED_UNICODE) . "\n";
    @file_put_contents($log_file, $log_entry, FILE_APPEND | LOCK_EX);
}
?>