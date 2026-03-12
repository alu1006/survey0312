// ===== Survey App =====
(function () {
  'use strict';

  const totalSteps = 5;
  let currentStep = 1;

  // DOM Elements
  const cards = document.querySelectorAll('.question-card');
  const progressFill = document.querySelector('.progress-fill');
  const progressText = document.getElementById('progressText');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const btnSubmit = document.getElementById('btnSubmit');
  const form = document.getElementById('surveyForm');
  const completionScreen = document.getElementById('completionScreen');
  const resultSummary = document.getElementById('resultSummary');
  const btnRestart = document.getElementById('btnRestart');

  // Star Rating Elements
  const stars = document.querySelectorAll('.star');
  const ratingLabel = document.getElementById('ratingLabel');
  const ratingValue = document.getElementById('ratingValue');

  const ratingTexts = ['', '😞 非常不滿意', '😕 不太滿意', '😐 普通', '😊 滿意', '🤩 非常滿意'];

  // ===== Initialize =====
  function init() {
    updateView();
    setupStarRating();
    setupEventListeners();
  }

  // ===== Update View =====
  function updateView() {
    // Show / hide cards
    cards.forEach((card) => {
      const step = parseInt(card.dataset.step);
      card.classList.toggle('active', step === currentStep);
    });

    // Progress
    const pct = (currentStep / totalSteps) * 100;
    progressFill.style.width = pct + '%';
    progressText.textContent = `第 ${currentStep} 題 / 共 ${totalSteps} 題`;

    // Buttons
    btnPrev.disabled = currentStep === 1;

    if (currentStep === totalSteps) {
      btnNext.style.display = 'none';
      btnSubmit.style.display = 'flex';
    } else {
      btnNext.style.display = 'flex';
      btnSubmit.style.display = 'none';
    }
  }

  // ===== Star Rating =====
  function setupStarRating() {
    stars.forEach((star) => {
      star.addEventListener('mouseenter', () => {
        const val = parseInt(star.dataset.value);
        highlightStars(val);
      });

      star.addEventListener('mouseleave', () => {
        const selected = parseInt(ratingValue.value) || 0;
        highlightStars(selected);
      });

      star.addEventListener('click', () => {
        const val = parseInt(star.dataset.value);
        ratingValue.value = val;
        highlightStars(val);
        ratingLabel.textContent = ratingTexts[val];
        ratingLabel.style.color = 'var(--text-primary)';
      });
    });
  }

  function highlightStars(count) {
    stars.forEach((s) => {
      const v = parseInt(s.dataset.value);
      s.classList.toggle('selected', v <= count);
      s.classList.toggle('hovered', v <= count);
    });
  }

  // ===== Validation =====
  function validateStep(step) {
    switch (step) {
      case 1: {
        const val = document.getElementById('q1').value.trim();
        if (!val) {
          shakeCard(step);
          return false;
        }
        return true;
      }
      case 2: {
        const checked = document.querySelector('input[name="age"]:checked');
        if (!checked) {
          shakeCard(step);
          return false;
        }
        return true;
      }
      case 3: {
        if (!ratingValue.value) {
          shakeCard(step);
          return false;
        }
        return true;
      }
      case 4:
        // Checkbox is optional, allow continue
        return true;
      case 5:
        // Textarea is optional
        return true;
      default:
        return true;
    }
  }

  function shakeCard(step) {
    const card = document.querySelector(`.question-card[data-step="${step}"]`);
    card.classList.add('shake');
    setTimeout(() => card.classList.remove('shake'), 400);
  }

  // ===== Collect Results =====
  function collectResults() {
    const name = document.getElementById('q1').value.trim();
    const ageEl = document.querySelector('input[name="age"]:checked');
    const age = ageEl ? ageEl.value : '未填寫';
    const rating = ratingValue.value ? `${ratingValue.value} 顆星 ${ratingTexts[ratingValue.value]}` : '未評分';

    const featureEls = document.querySelectorAll('input[name="features"]:checked');
    const features = featureEls.length > 0
      ? Array.from(featureEls).map((el) => el.value).join('、')
      : '未選擇';

    const suggestions = document.getElementById('q5').value.trim() || '無';

    return { name, age, rating, features, suggestions };
  }

  function showResults(data) {
    const items = [
      { label: '姓名', value: data.name },
      { label: '年齡範圍', value: data.age },
      { label: '滿意度', value: data.rating },
      { label: '喜歡功能', value: data.features },
      { label: '其他建議', value: data.suggestions },
    ];

    resultSummary.innerHTML = items
      .map(
        (item) => `
        <div class="result-item">
          <span class="result-label">${item.label}</span>
          <span class="result-value">${item.value}</span>
        </div>`
      )
      .join('');
  }

  // ===== Event Listeners =====
  function setupEventListeners() {
    btnNext.addEventListener('click', () => {
      if (!validateStep(currentStep)) return;
      if (currentStep < totalSteps) {
        currentStep++;
        updateView();
      }
    });

    btnPrev.addEventListener('click', () => {
      if (currentStep > 1) {
        currentStep--;
        updateView();
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateStep(currentStep)) return;

      const data = collectResults();
      showResults(data);

      // Hide form, show completion
      form.style.display = 'none';
      document.querySelector('.progress-bar-container').style.display = 'none';
      completionScreen.style.display = 'block';

      // Log to console (in a real app, send to server)
      console.log('📋 問卷結果：', data);
    });

    btnRestart.addEventListener('click', () => {
      // Reset form
      form.reset();
      ratingValue.value = '';
      highlightStars(0);
      ratingLabel.textContent = '請點選星星評分';
      ratingLabel.style.color = '';

      currentStep = 1;
      updateView();

      completionScreen.style.display = 'none';
      form.style.display = 'block';
      document.querySelector('.progress-bar-container').style.display = 'block';
    });
  }

  // GO!
  init();
})();
