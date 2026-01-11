// widgets.js - Виджет обратного звонка и ИИ-агент

document.addEventListener('DOMContentLoaded', function() {
    // ===== ВИДЖЕТ ОБРАТНОГО ЗВОНКА =====
    const callbackButton = document.getElementById('callback-button');
    const callbackForm = document.getElementById('callback-form');
    const submitCallback = document.getElementById('submit-callback');

    if (callbackButton && callbackForm) {
        callbackButton.addEventListener('click', function() {
            if (callbackForm.style.display === 'block') {
                callbackForm.style.display = 'none';
                callbackButton.setAttribute('aria-label', 'Заказать обратный звонок');
            } else {
                callbackForm.style.display = 'block';
                callbackButton.setAttribute('aria-label', 'Закрыть форму звонка');
            }
        });

        if (submitCallback) {
            submitCallback.addEventListener('click', async function() {
                const name = document.getElementById('callback-name').value.trim();
                const phone = document.getElementById('callback-phone').value.trim();

                if (!name || !phone) {
                    alert('Пожалуйста, заполните все поля');
                    return;
                }

                // Валидация телефона
                const phoneRegex = /^[\d\s\-\+\(\)]{10,20}$/;
                if (!phoneRegex.test(phone)) {
                    alert('Пожалуйста, введите корректный номер телефона');
                    return;
                }

                try {
                    // Отправка данных на сервер
                    const response = await fetch('/api/callback.php', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            name: name,
                            phone: phone
                        })
                    });

                    const result = await response.json();

                    if (result.success) {
                        alert('Спасибо! Мы перезвоним вам в течение 30 минут.');
                        document.getElementById('callback-name').value = '';
                        document.getElementById('callback-phone').value = '';
                        callbackForm.style.display = 'none';
                        callbackButton.setAttribute('aria-label', 'Заказать обратный звонок');
                    } else {
                        alert('Ошибка: ' + result.message);
                    }
                } catch (error) {
                    console.error('Ошибка отправки формы:', error);
                    alert('Ошибка сети. Пожалуйста, попробуйте позже.');
                }
            });
        }
    }

    // ===== ИИ-АГЕНТ (ЧАТ-БОТ) =====
    const aiAgentButton = document.getElementById('ai-agent-button');
    const aiAgentWindow = document.getElementById('ai-agent-window');
    const closeAiAgent = document.getElementById('close-ai-agent');
    const sendAiMessage = document.getElementById('send-ai-agent-message');
    const aiInput = document.getElementById('ai-agent-input');
    const aiMessages = document.getElementById('ai-agent-messages');

    if (aiAgentButton && aiAgentWindow) {
        // Открытие/закрытие чата
        aiAgentButton.addEventListener('click', function() {
            if (aiAgentWindow.style.display === 'block') {
                aiAgentWindow.style.display = 'none';
                aiAgentButton.setAttribute('aria-label', 'Открыть ИИ-консультанта');
            } else {
                aiAgentWindow.style.display = 'block';
                aiAgentButton.setAttribute('aria-label', 'Закрыть ИИ-консультанта');
                // Фокус на поле ввода при открытии
                setTimeout(() => aiInput.focus(), 100);
            }
        });

        // Закрытие чата
        if (closeAiAgent) {
            closeAiAgent.addEventListener('click', function() {
                aiAgentWindow.style.display = 'none';
                aiAgentButton.setAttribute('aria-label', 'Открыть ИИ-консультанта');
            });
        }

        // Отправка сообщения
        if (sendAiMessage && aiInput && aiMessages) {
            sendAiMessage.addEventListener('click', sendAiMessageHandler);
            
            aiInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    sendAiMessageHandler();
                }
            });
        }

        function sendAiMessageHandler() {
            const message = aiInput.value.trim();
            if (!message) return;

            // Добавляем сообщение пользователя
            addMessage(message, 'user');
            aiInput.value = '';

            // Имитация ответа ИИ
            setTimeout(() => {
                const response = getAIResponse(message);
                addMessage(response, 'bot');
            }, 1000);
        }

        function addMessage(text, sender) {
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${sender}`;
            messageDiv.style.cssText = `
                padding: 10px 15px;
                margin: 10px 0;
                border-radius: 20px;
                max-width: 80%;
                word-wrap: break-word;
                background: ${sender === 'user' ? '#007bff' : '#f1f1f1'};
                color: ${sender === 'user' ? 'white' : '#333'};
                ${sender === 'user' ? 'margin-left: auto;' : 'margin-right: auto;'}
                border-bottom-right-radius: ${sender === 'user' ? '5px' : '20px'};
                border-bottom-left-radius: ${sender === 'user' ? '20px' : '5px'};
            `;
            messageDiv.textContent = text;
            aiMessages.appendChild(messageDiv);
            aiMessages.scrollTop = aiMessages.scrollHeight;
        }

        function getAIResponse(message) {
            // Простейшая логика ответов
            const lowerMessage = message.toLowerCase();
            
            if (lowerMessage.includes('привет') || lowerMessage.includes('здравствуй')) {
                return 'Здравствуйте! Я ИИ-консультант по Value Engineering. Чем могу помочь?';
            }
            
            if (lowerMessage.includes('цена') || lowerMessage.includes('стоимость')) {
                return 'Стоимость услуг VE зависит от типа объекта и стадии проекта. Для точного расчета воспользуйтесь калькулятором на главной странице или оставьте заявку.';
            }
            
            if (lowerMessage.includes('ве') || lowerMessage.includes('value engineering')) {
                return 'Value Engineering (VE) — методология оптимизации затрат при сохранении качества. Мы помогаем сократить CAPEX на 15-25% и OPEX на 20-40%.';
            }
            
            if (lowerMessage.includes('калькулятор') || lowerMessage.includes('рассчитать')) {
                return 'Калькулятор экономии находится на главной странице. Там вы можете ввести параметры своего проекта и получить предварительный расчет.';
            }
            
            if (lowerMessage.includes('контакт') || lowerMessage.includes('связаться')) {
                return 'Наши контакты: +7 (991) 074-58-48, contact@ve-engineering.ru. Или перейдите в раздел "Контакты" для отправки заявки.';
            }
            
            // Общий ответ
            const responses = [
                'Могу рассказать о методологии Value Engineering, услугах компании, калькуляторе экономии или контактах.',
                'Попробуйте задать более конкретный вопрос о Value Engineering, наших услугах или калькуляторе.',
                'Для расчета экономии на вашем проекте рекомендую воспользоваться калькулятором на главной странице.',
                'Если вам нужен индивидуальный расчет, оставьте заявку в разделе "Контакты" - мы свяжемся в течение 24 часов.'
            ];
            
            return responses[Math.floor(Math.random() * responses.length)];
        }
    }

    // Скрытие виджетов при клике вне их области
    document.addEventListener('click', function(e) {
        // Для обратного звонка
        if (callbackForm && callbackForm.style.display === 'block') {
            if (!callbackForm.contains(e.target) && !callbackButton.contains(e.target)) {
                callbackForm.style.display = 'none';
                callbackButton.setAttribute('aria-label', 'Заказать обратный звонок');
            }
        }
        
        // Для ИИ-агента
        if (aiAgentWindow && aiAgentWindow.style.display === 'block') {
            if (!aiAgentWindow.contains(e.target) && !aiAgentButton.contains(e.target)) {
                aiAgentWindow.style.display = 'none';
                aiAgentButton.setAttribute('aria-label', 'Открыть ИИ-консультанта');
            }
        }
    });

    // Закрытие по Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (callbackForm && callbackForm.style.display === 'block') {
                callbackForm.style.display = 'none';
                callbackButton.setAttribute('aria-label', 'Заказать обратный звонок');
            }
            if (aiAgentWindow && aiAgentWindow.style.display === 'block') {
                aiAgentWindow.style.display = 'none';
                aiAgentButton.setAttribute('aria-label', 'Открыть ИИ-консультанта');
            }
        }
    });
});