// Функция инициализации теста
function initTest() {
    // DOM элементы
    const startBlockEl = document.getElementById('start-block');
    const testSectionEl = document.getElementById('test-section');
    const questionnaireEl = document.getElementById('questionnaire');
    const progressBarEl = document.getElementById('progress-bar');
    const progressTextEl = document.getElementById('progress-text');
    const prevButtonEl = document.getElementById('prev-button');
    const nextButtonEl = document.getElementById('next-button');
    const resultsEl = document.getElementById('results');
    const virginResultsEl = document.getElementById('virgin-results');
    const vulnerableResultsEl = document.getElementById('vulnerable-results');
    const alchemicalResultsEl = document.getElementById('alchemical-results');
    
    // Шаблоны
    const questionTemplate = document.getElementById('question-template');
    
    // Кнопка начала тестирования
    const startButtonEl = document.getElementById('start-test');
    
    // Текущий блок вопросов
    let currentBlockIndex = 0;
    
    // Обработчик для кнопки начала тестирования
    if (startBlockEl && startButtonEl) {
        startButtonEl.addEventListener('click', function() {
            startBlockEl.style.display = 'none';
            testSectionEl.style.display = 'block';
            
            // Запускаем тест
            renderQuestionBlocks();
            updateNavigationButtons();
            showCurrentBlock();
        });
    } else {
        // Если страница открывается без стартового блока, сразу показываем тест
        renderQuestionBlocks();
        updateNavigationButtons();
        showCurrentBlock();
    }
    
    // Обработчики для кнопок "Читать далее"
    document.querySelectorAll('.result__more-btn').forEach(button => {
        button.addEventListener('click', function() {
            const extendedBlock = this.nextElementSibling;
            if (extendedBlock.style.display === 'none' || !extendedBlock.style.display) {
                extendedBlock.style.display = 'block';
                this.textContent = 'Скрыть';
            } else {
                extendedBlock.style.display = 'none';
                this.textContent = 'Читать далее';
            }
        });
    });
    
    // Функция перемешивания массива (алгоритм Fisher-Yates)
    function shuffleArray(array) {
        const newArray = [...array]; // Создаем копию, чтобы не изменять оригинал
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }
    
    // Перемешиваем вопросы, но сохраняем исходные ID
    const shuffledQuestions = shuffleArray(window.questions);
    
    // Группируем вопросы в блоки по 3
    const questionBlocks = [];
    for (let i = 0; i < shuffledQuestions.length; i += 3) {
        const blockQuestions = shuffledQuestions.slice(i, Math.min(i + 3, shuffledQuestions.length));
        if (blockQuestions.length > 0) {
            questionBlocks.push(blockQuestions);
        }
    }
    
    // Рендеринг блоков вопросов
    function renderQuestionBlocks() {
        questionnaireEl.innerHTML = '';
        
        // Глобальный счетчик для сквозной нумерации от 1 до 66
        let globalDisplayNumber = 1;
        
        questionBlocks.forEach(function(block, blockIndex) {
            const blockDiv = document.createElement('div');
            blockDiv.className = 'question-block';
            blockDiv.dataset.blockIndex = blockIndex;
            
            // Сортируем вопросы по ID для внутренней обработки
            const sortedBlockQuestions = [...block].sort((a, b) => a.id - b.id);
            
            sortedBlockQuestions.forEach(function(question) {
                const questionEl = questionTemplate.content.cloneNode(true);
                const questionTextEl = questionEl.querySelector('.question__text');
                
                // Используем глобальный порядковый номер для отображения в HTML
                questionTextEl.textContent = globalDisplayNumber + '. ' + question.text;
                globalDisplayNumber++; // Увеличиваем счетчик для следующего вопроса
                
                // Настраиваем радио-кнопки (используем оригинальный ID для обработки)
                const radioInputs = questionEl.querySelectorAll('.question__radio');
                for (let valueIndex = 0; valueIndex < radioInputs.length; valueIndex++) {
                    const input = radioInputs[valueIndex];
                    input.setAttribute('name', 'q' + question.id);
                    input.setAttribute('value', valueIndex + 1);
                    input.dataset.questionId = question.id;
                    input.dataset.category = question.category;
                    input.addEventListener('change', updateNavigationButtons);
                }
                
                blockDiv.appendChild(questionEl);
            });
            
            questionnaireEl.appendChild(blockDiv);
        });
    }
    
    // Показываем текущий блок вопросов
    function showCurrentBlock() {
        const blocks = document.querySelectorAll('.question-block');
        for (let index = 0; index < blocks.length; index++) {
            if (index === currentBlockIndex) {
                blocks[index].classList.add('active');
            } else {
                blocks[index].classList.remove('active');
            }
        }
        
        // Обновляем прогресс-бар и текст процента
        const progress = Math.round(((currentBlockIndex + 1) / questionBlocks.length) * 100);
        progressBarEl.style.width = progress + '%';
        progressTextEl.textContent = progress + '%';
    }
    
    // Переходим к следующему блоку
    function goToNextBlock() {
        if (currentBlockIndex < questionBlocks.length - 1) {
            currentBlockIndex++;
            showCurrentBlock();
            updateNavigationButtons();
        } else {
            // Кнопка "Вперед" на последнем блоке должна запускать расчет результатов
            calculateResults();
        }
    }
    
    // Переходим к предыдущему блоку
    function goToPrevBlock() {
        if (currentBlockIndex > 0) {
            currentBlockIndex--;
            showCurrentBlock();
            updateNavigationButtons();
        }
    }
    
    // Обновляем состояние кнопок навигации
    function updateNavigationButtons() {
        // Проверка кнопки "Назад"
        prevButtonEl.disabled = currentBlockIndex === 0;
        
        // Проверка кнопки "Вперед"
        const currentBlock = document.querySelector('.question-block[data-block-index="' + currentBlockIndex + '"]');
        let allQuestionsAnswered = true;
        
        // Если блок не найден, отключаем кнопку
        if (!currentBlock) {
            nextButtonEl.disabled = true;
            return;
        }
        
        const inputs = currentBlock.querySelectorAll('input[type="radio"]');
        const questionNames = {};
        
        for (let i = 0; i < inputs.length; i++) {
            const name = inputs[i].getAttribute('name');
            questionNames[name] = true;
        }
        
        for (const name in questionNames) {
            if (!currentBlock.querySelector('input[name="' + name + '"]:checked')) {
                allQuestionsAnswered = false;
                break;
            }
        }
        
        nextButtonEl.disabled = !allQuestionsAnswered;
        
        // Если это последний блок, меняем кнопку "Вперед" на "Получить результаты"
        if (currentBlockIndex === questionBlocks.length - 1) {
            nextButtonEl.textContent = 'Получить результаты';
            nextButtonEl.classList.add('button--accent');
        } else {
            nextButtonEl.textContent = 'Вперед';
            nextButtonEl.classList.remove('button--accent');
        }
    }
    
    // Рассчитываем результаты
    function calculateResults() {
        try {
            // Создаем объект для подсчета баллов
            const scores = {};
            const totalQuestionsByCategory = {};
            
            // Инициализируем счетчики
            Object.keys(window.goddessNames || {}).forEach(function(goddess) {
                scores[goddess] = 0;
                totalQuestionsByCategory[goddess] = 0;
            });
            
            // Подсчитываем количество вопросов в каждой категории
            window.questions.forEach(function(q) {
                totalQuestionsByCategory[q.category] = (totalQuestionsByCategory[q.category] || 0) + 1;
            });
            
            // Подсчитываем баллы по ответам
            window.questions.forEach(function(question) {
                const selectedRadio = document.querySelector('input[name="q' + question.id + '"]:checked');
                
                if (selectedRadio) {
                    const category = question.category;
                    scores[category] = (scores[category] || 0) + parseInt(selectedRadio.value);
                }
            });
            
            // Вычисляем проценты
            const percentages = {};
            for (const category in scores) {
                const maxPossibleScore = totalQuestionsByCategory[category] * 6; // максимальный балл за вопрос - 6
                if (maxPossibleScore > 0) {
                    percentages[category] = Math.round((scores[category] / maxPossibleScore) * 100);
                } else {
                    percentages[category] = 0;
                }
            }
            
            // Обновляем результаты в HTML
            updateResultsDisplay(percentages);
            
            // Скрываем блоки вопросов и кнопки навигации
            if (testSectionEl) {
                testSectionEl.style.display = 'none';
            } else {
                questionnaireEl.style.display = 'none';
                document.querySelector('.navigation-buttons').style.display = 'none';
            }
            
            // Показываем блок с результатами
            resultsEl.classList.add('is-visible');
            resultsEl.scrollIntoView({ behavior: 'smooth' });
        } catch (error) {
            console.error('Ошибка при расчете результатов:', error);
            alert('Произошла ошибка при расчете результатов. Пожалуйста, обновите страницу и попробуйте снова.');
        }
    }
    
    // Обновляем отображение результатов в HTML
    function updateResultsDisplay(percentages) {
        try {
            // Для каждой богини обновляем значения в существующих элементах
            Object.keys(window.goddessNames || {}).forEach(function(goddessId) {
                // Получаем процент для этой богини
                const percentage = percentages[goddessId] || 0;
                
                // Находим элемент результата для богини
                const resultEl = document.getElementById('result-' + goddessId);
                
                if (resultEl) {
                    // Устанавливаем значение процента
                    const valueEl = resultEl.querySelector('.result__value');
                    if (valueEl) {
                        valueEl.textContent = percentage + '%';
                    }
                    
                    // Анимируем прогресс-бар от 0 до значения процента
                    const progressEl = resultEl.querySelector('.result__progress');
                    if (progressEl) {
                        // ВАЖНО: Сначала удаляем все встроенные стили
                        progressEl.removeAttribute('style');
                        
                        // Затем устанавливаем ширину через стиль с !important
                        progressEl.style.cssText = `width: ${percentage}% !important`;
                        
                        // Для поддержки IE и старых браузеров также установим инлайновый стиль
                        progressEl.setAttribute('style', `width: ${percentage}% !important`);
                    }
                    // Устанавливаем описание богини
                    const descriptionEl = resultEl.querySelector('.result__description');
                    if (descriptionEl && window.goddessDescriptions && window.goddessDescriptions[goddessId]) {
                        descriptionEl.textContent = window.goddessDescriptions[goddessId];
                    }
                }
            });
            
            // Сортируем результаты в каждой категории
            if (virginResultsEl) {
                sortResultsInGroup(virginResultsEl, percentages);
            }
            if (vulnerableResultsEl) {
                sortResultsInGroup(vulnerableResultsEl, percentages);
            }
            if (alchemicalResultsEl) {
                sortResultsInGroup(alchemicalResultsEl, percentages);
            }
        } catch (error) {
            console.error('Ошибка при обновлении результатов:', error);
        }
    }
    
    // Сортировка результатов в группе
    function sortResultsInGroup(groupEl, percentages) {
        // Получаем все элементы результатов
        const resultElements = Array.from(groupEl.querySelectorAll('.result'));
        
        // Сортируем элементы по проценту (от большего к меньшему)
        resultElements.sort(function(a, b) {
            const idA = a.id.replace('result-', '');
            const idB = b.id.replace('result-', '');
            return (percentages[idB] || 0) - (percentages[idA] || 0);
        });
        
        // Очищаем группу и добавляем отсортированные элементы
        const tempContainer = document.createDocumentFragment();
        resultElements.forEach(function(element) {
            tempContainer.appendChild(element.cloneNode(true));
        });
        
        groupEl.innerHTML = '';
        groupEl.appendChild(tempContainer);
        
        // Восстанавливаем обработчики для кнопок "Читать далее"
        groupEl.querySelectorAll('.result__more-btn').forEach(button => {
            button.addEventListener('click', function() {
                const extendedBlock = this.nextElementSibling;
                if (extendedBlock.style.display === 'none' || !extendedBlock.style.display) {
                    extendedBlock.style.display = 'block';
                    this.textContent = 'Скрыть';
                } else {
                    extendedBlock.style.display = 'none';
                    this.textContent = 'Читать далее';
                }
            });
        });
    }
    
    // Обработчики событий кнопок
    nextButtonEl.addEventListener('click', goToNextBlock);
    prevButtonEl.addEventListener('click', goToPrevBlock);
}

// Инициализация теста при загрузке DOM
document.addEventListener('DOMContentLoaded', function() {
    if (typeof window.questions !== 'undefined' && typeof window.goddessNames !== 'undefined') {
        initTest();
    } else {
        console.error('Данные для теста не загружены. Убедитесь, что файл data.js подключен корректно.');
    }
});

// Экспортируем функцию инициализации
export default initTest;