// Инициализация страницы AACE
function initAACEPage() {
    // AACE Knowledge Base Filtering
    const aaceFilterButtons = document.querySelectorAll('.aace-filter-btn');
    const aaceCards = document.querySelectorAll('.aace-rp-card');
    
    aaceFilterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            aaceFilterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            button.classList.add('active');
            
            const filterValue = button.getAttribute('data-filter');
            
            // Filter AACE cards
            aaceCards.forEach(card => {
                const tags = card.getAttribute('data-tags');
                
                if (filterValue === 'all' || tags.includes(filterValue)) {
                    card.style.display = 'block';
                    card.style.animation = 'fadeInUp 0.5s ease';
                } else {
                    card.style.display = 'none';
                }
            });
            
            // Отслеживаем фильтрацию AACE
            if (typeof gtag !== 'undefined') {
                gtag('event', 'aace_filter', {
                    'event_category': 'AACE',
                    'event_label': filterValue
                });
            }
        });
    });
    
    // Инициализация выбора вариантов в инструменте самооценки
    const assessmentOptions = document.querySelectorAll('.assessment-option');
    assessmentOptions.forEach(option => {
        option.addEventListener('click', function() {
            const radio = this.querySelector('input[type="radio"]');
            if (radio) {
                radio.checked = true;
                
                // Убрать выделение со всех вариантов в этой группе
                const groupName = radio.getAttribute('name');
                document.querySelectorAll(`input[name="${groupName}"]`).forEach(input => {
                    input.closest('.assessment-option').classList.remove('selected');
                });
                
                // Выделить выбранный вариант
                this.classList.add('selected');
            }
        });
    });
}

// Функции для работы с вкладкой AACE

// Запрос VE-аудита
function requestVEAudit() {
    openModal('audit');
}

// Функция расчета зрелости проекта
function calculateMaturity() {
    const stage = document.querySelector('input[name="stage"]:checked');
    const documents = document.querySelector('input[name="documents"]:checked');
    const parameters = document.querySelector('input[name="parameters"]:checked');
    const accuracy = document.querySelector('input[name="accuracy"]:checked');
    const purpose = document.querySelector('input[name="purpose"]:checked');
    
    if (!stage || !documents || !parameters || !accuracy || !purpose) {
        alert('Пожалуйста, ответьте на все вопросы');
        return;
    }
    
    // Рассчитываем средний класс AACE
    const values = [
        parseInt(stage.value),
        parseInt(documents.value),
        parseInt(parameters.value),
        parseInt(accuracy.value),
        parseInt(purpose.value)
    ];
    
    // Взвешенный расчет: стадия проекта имеет больший вес
    const weightedAverage = Math.round(
        (values[0] * 0.4) + // Стадия - 40%
        (values[1] * 0.2) + // Документация - 20%
        (values[2] * 0.15) + // Параметры - 15%
        (values[3] * 0.15) + // Точность - 15%
        (values[4] * 0.1)   // Цель - 10%
    );
    
    const aaceClass = Math.max(1, Math.min(5, weightedAverage));
    
    // Данные для разных классов AACE
    const classData = {
        5: {
            accuracy: '±50-100%',
            vePotential: '25-40%',
            veStage: 'На этапе концепции',
            recommendations: 'Рекомендуется провести VE-анализ для оценки принципиальной возможности проекта и выбора оптимальной концепции. Основное внимание на анализ альтернативных технологических путей и принципиальных решений.',
            veTasks: 'Анализ альтернативных технологических путей, оценка принципиальной осуществимости, определение оптимальной производительности и масштаба проекта'
        },
        4: {
            accuracy: '±30-50%',
            vePotential: '15-25%',
            veStage: 'На этапе Pre-FEED',
            recommendations: 'Идеальное время для оптимизации основных технологических схем и компоновки объекта. Фокус на выборе оптимального оборудования и сокращении избыточных резервов.',
            veTasks: 'Оптимизация технологических схем, выбор оптимального оборудования, сокращение избыточных резервов и запасов, оптимизация компоновки'
        },
        3: {
            accuracy: '±20-30%',
            vePotential: '10-20%',
            veStage: 'Перед утверждением ТЭО',
            recommendations: 'Ключевая стадия для проведения полного VE-анализа перед утверждением ТЭО и санкцией на финансирование. Оптимизация детальных решений с учетом всего жизненного цикла.',
            veTasks: 'Оптимизация детальных технологических решений, анализ функций оборудования, сокращение капитальных затрат, оптимизация эксплуатационных расходов'
        },
        2: {
            accuracy: '±15-20%',
            vePotential: '5-10%',
            veStage: 'На этапе детального проектирования',
            recommendations: 'Фокус на точечной оптимизации систем и оборудования. Рекомендуется VE-анализ перед финализацией проектной документации для устранения избыточности.',
            veTasks: 'Точечная оптимизация систем, устранение избыточности в проектных решениях, оптимизация спецификаций материалов и оборудования'
        },
        1: {
            accuracy: '±10-15%',
            vePotential: '3-5%',
            veStage: 'На этапе рабочей документации',
            recommendations: 'Ограниченный потенциал VE. Основное внимание на оптимизацию закупок и методов строительства. Фокус на снижении затрат через выбор поставщиков и оптимизацию строительных процессов.',
            veTasks: 'Оптимизация закупочной стратегии, выбор методов строительства, оптимизация графиков поставок, снижение логистических затрат'
        }
    };
    
    const data = classData[aaceClass];
    
    // Обновляем результаты
    document.getElementById('resultClass').textContent = `Класс ${aaceClass}`;
    document.getElementById('resultAccuracy').textContent = data.accuracy;
    document.getElementById('resultVEPotential').textContent = data.vePotential;
    document.getElementById('resultVEStage').textContent = data.veStage;
    document.getElementById('resultRecommendations').textContent = data.recommendations;
    document.getElementById('resultVETasks').textContent = data.veTasks;
    
    // Показываем блок с результатами
    document.getElementById('assessmentResult').style.display = 'block';
    
    // Прокручиваем к результатам
    document.getElementById('assessmentResult').scrollIntoView({ behavior: 'smooth' });
    
    // Отслеживаем расчет зрелости проекта
    if (typeof gtag !== 'undefined') {
        gtag('event', 'aace_assessment', {
            'event_category': 'AACE',
            'event_label': `Class ${aaceClass}`,
            'value': aaceClass
        });
    }
}

// Печать результатов самооценки
function printAssessment() {
    const resultElement = document.getElementById('assessmentResult');
    if (resultElement.style.display === 'block') {
        const originalContents = document.body.innerHTML;
        const printContents = resultElement.innerHTML;
        
        document.body.innerHTML = `
            <html>
                <head>
                    <title>Результат самооценки AACE</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 20px; }
                        .aace-class-indicator {
                            display: inline-block;
                            padding: 10px 25px;
                            background: #1E3A8A;
                            color: white;
                            border-radius: 20px;
                            font-weight: 700;
                            font-size: 1.5rem;
                            margin: 15px 0;
                        }
                        h4 { color: #1E3A8A; }
                        .print-header {
                            text-align: center;
                            margin-bottom: 30px;
                            border-bottom: 2px solid #1E3A8A;
                            padding-bottom: 15px;
                        }
                        .print-footer {
                            margin-top: 50px;
                            text-align: center;
                            font-size: 0.8rem;
                            color: #666;
                        }
                    </style>
                </head>
                <body>
                    <div class="print-header">
                        <h2>Результат самооценки зрелости проекта</h2>
                        <p>Value Engineering Platform | ${new Date().toLocaleDateString('ru-RU')}</p>
                    </div>
                    ${printContents}
                    <div class="print-footer">
                        <p>© 2023 Value Engineering Platform. Все права защищены.</p>
                        <p>Этот отчет сгенерирован автоматически на основе методологии AACE International.</p>
                    </div>
                </body>
            </html>
        `;
        
        window.print();
        document.body.innerHTML = originalContents;
        location.reload(); // Восстанавливаем исходное состояние страницы
    } else {
        alert('Пожалуйста, сначала выполните самооценку зрелости проекта.');
    }
}