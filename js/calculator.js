// ROI Calculation Function
function calculateROI() {
    const projectBudget = parseFloat(document.getElementById('projectBudget').value) || 500;
    const veCostPercent = parseFloat(document.getElementById('veCostPercent').value) || 2;
    const capexSaving = parseFloat(document.getElementById('capexSaving').value) || 15;
    const annualOpex = parseFloat(document.getElementById('annualOpex').value) || 35;
    const opexSaving = parseFloat(document.getElementById('opexSaving').value) || 20;
    
    const veCost = (projectBudget * veCostPercent) / 100;
    const capexSavingAmount = (projectBudget * capexSaving) / 100;
    const netCapexSaving = capexSavingAmount - veCost;
    const annualOpexSaving = (annualOpex * opexSaving) / 100;
    const paybackPeriod = veCost / annualOpexSaving;
    const total5YearSaving = capexSavingAmount + (annualOpexSaving * 4);
    const roiRatio = (total5YearSaving / veCost).toFixed(1);
    
    document.getElementById('veCostResult').textContent = `${veCost.toFixed(1)} млн ₽`;
    document.getElementById('capexSavingResult').textContent = `${capexSavingAmount.toFixed(1)} млн ₽`;
    document.getElementById('netCapexSaving').textContent = `${netCapexSaving.toFixed(1)} млн ₽`;
    document.getElementById('annualOpexSaving').textContent = `${annualOpexSaving.toFixed(1)} млн ₽/год`;
    document.getElementById('paybackPeriod').textContent = `${paybackPeriod.toFixed(1)} года`;
    
    document.getElementById('year0Cost').textContent = veCost.toFixed(1);
    document.getElementById('year1Saving').textContent = annualOpexSaving.toFixed(1);
    document.getElementById('capexTotal').textContent = capexSavingAmount.toFixed(1);
    document.getElementById('year1Total').textContent = (annualOpexSaving + capexSavingAmount).toFixed(1);
    document.getElementById('annualSaving').textContent = annualOpexSaving.toFixed(1);
    document.getElementById('total5YearSaving').textContent = total5YearSaving.toFixed(1);
    document.getElementById('roiRatio').textContent = `${roiRatio}x`;
    
    let conclusion = '';
    if (paybackPeriod < 1) {
        conclusion = `Услуги VE окупаются за ${(paybackPeriod * 12).toFixed(0)} месяцев! Экономия на CAPEX полностью покрывает стоимость услуг.`;
    } else if (paybackPeriod <= 3) {
        conclusion = `Услуги VE окупаются за ${paybackPeriod.toFixed(1)} года. Это отличная инвестиция с коэффициентом возврата ${roiRatio}x.`;
    } else {
        conclusion = `Услуги VE окупаются за ${paybackPeriod.toFixed(1)} года. Основная экономия достигается за счет снижения CAPEX на ${capexSaving}%.`;
    }
    
    document.getElementById('roiConclusion').textContent = conclusion;
    document.getElementById('roiResults').style.display = 'block';
    
    if (typeof gtag !== 'undefined') {
        gtag('event', 'roi_calculation', {
            'event_category': 'Calculator',
            'event_label': 'ROI Calculator',
            'value': Math.round(paybackPeriod * 10)
        });
    }
}

// Инициализация калькулятора ROI
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('roiCalculator')) {
        setTimeout(calculateROI, 500);
    }
    
    // Мультишаговый калькулятор
    const nextStepButtons = document.querySelectorAll('.next-step');
    
    nextStepButtons.forEach(button => {
        button.addEventListener('click', function() {
            const currentStep = this.closest('.calculator-step');
            const nextStepId = this.getAttribute('data-next');
            
            const inputs = currentStep.querySelectorAll('input[required], select[required]');
            let valid = true;
            
            inputs.forEach(input => {
                if (!input.value.trim()) {
                    valid = false;
                    input.style.borderColor = '#f44336';
                } else {
                    input.style.borderColor = '';
                }
            });
            
            if (!valid) {
                alert('Пожалуйста, заполните все обязательные поля');
                return;
            }
            
            currentStep.style.display = 'none';
            document.querySelector(`.calculator-step[data-step="${nextStepId}"]`).style.display = 'block';
            
            document.querySelectorAll('.step').forEach(step => {
                step.classList.remove('active');
                if (parseInt(step.getAttribute('data-step')) <= parseInt(nextStepId)) {
                    step.classList.add('active');
                }
            });
            
            if (typeof gtag !== 'undefined') {
                gtag('event', 'calculator_step', {
                    'event_category': 'Calculator',
                    'event_label': `Step ${nextStepId}`
                });
            }
        });
    });
    
    // Кнопка "Назад" в калькуляторе
    document.addEventListener('click', function(e) {
        if (e.target.hasAttribute('data-prev')) {
            const prevStepId = e.target.getAttribute('data-prev');
            const currentStep = e.target.closest('.calculator-step');
            
            currentStep.style.display = 'none';
            document.querySelector(`.calculator-step[data-step="${prevStepId}"]`).style.display = 'block';
            
            document.querySelectorAll('.step').forEach(step => {
                step.classList.remove('active');
                if (parseInt(step.getAttribute('data-step')) <= parseInt(prevStepId)) {
                    step.classList.add('active');
                }
            });
        }
    });
});