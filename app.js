document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');
  
  const tab2611 = document.getElementById('tab-2611');
  const tab2706 = document.getElementById('tab-2706');
  const gridNumbers = document.getElementById('grid-numbers');
  
  const wsEmpty = document.getElementById('ws-empty');
  const wsContent = document.getElementById('ws-content');
  
  const wsCodeBadge = document.getElementById('ws-code-badge');
  const wsTitle = document.getElementById('ws-title');
  
  const electivePanel = document.getElementById('elective-panel');
  const btnHwajak = document.getElementById('btn-hwajak');
  const btnEonmae = document.getElementById('btn-eonmae');
  
  const gradingPanel = document.getElementById('grading-panel');
  const answersGrid = document.getElementById('answers-grid');
  
  const resultBanner = document.getElementById('result-banner');
  const resultIcon = document.getElementById('result-banner-icon');
  const resultStatus = document.getElementById('result-banner-status');
  const resultDetails = document.getElementById('result-banner-details');

  // --- State ---
  let currentExam = '2611'; // '2611' or '2706'
  let currentQuestion = null; // 1 to 45
  let selectedElective = null; // 'hwajak' or 'eonmae'

  // --- Theme Toggle ---
  const getPreferredTheme = () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return savedTheme;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  };

  const setTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    
    if (theme === 'light') {
      themeToggleBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>
      `;
    } else {
      themeToggleBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="5"></circle>
          <line x1="12" y1="1" x2="12" y2="3"></line>
          <line x1="12" y1="21" x2="12" y2="23"></line>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
          <line x1="1" y1="12" x2="3" y2="12"></line>
          <line x1="21" y1="12" x2="23" y2="12"></line>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
        </svg>
      `;
    }
  };

  setTheme(getPreferredTheme());
  themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    setTheme(currentTheme === 'light' ? 'dark' : 'light');
  });

  // --- Render Visual Grid (1 to 45) ---
  const renderGrid = () => {
    gridNumbers.innerHTML = '';
    for (let i = 1; i <= 45; i++) {
      const btn = document.createElement('button');
      btn.className = 'num-btn';
      if (i >= 35) {
        btn.classList.add('elective');
        btn.title = '선택과목 분기 문항';
      }
      btn.textContent = i;
      btn.dataset.num = i;
      
      btn.addEventListener('click', () => {
        selectQuestion(parseInt(btn.dataset.num));
      });
      
      gridNumbers.appendChild(btn);
    }
  };

  // --- Select Question Action ---
  const selectQuestion = (num) => {
    currentQuestion = num;
    
    // If transitioning from/to common/elective, reset elective choice
    if (num < 35) {
      selectedElective = null;
    }
    
    // Highlight in grid
    document.querySelectorAll('.num-btn').forEach(btn => {
      if (parseInt(btn.dataset.num) === num) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    refreshWorkspace();
  };

  // --- Exam Tabs Selection ---
  const selectExam = (exam) => {
    currentExam = exam;
    if (exam === '2611') {
      tab2611.classList.add('active');
      tab2706.classList.remove('active');
    } else {
      tab2611.classList.remove('active');
      tab2706.classList.add('active');
    }
    
    // Reload active question context
    if (currentQuestion) {
      refreshWorkspace();
    }
  };

  tab2611.addEventListener('click', () => selectExam('2611'));
  tab2706.addEventListener('click', () => selectExam('2706'));

  // --- Elective Selection ---
  const selectElectiveSubject = (subject) => {
    selectedElective = subject;
    if (subject === 'hwajak') {
      btnHwajak.classList.add('active');
      btnEonmae.classList.remove('active');
    } else {
      btnHwajak.classList.remove('active');
      btnEonmae.classList.add('active');
    }
    
    // Show grading options
    gradingPanel.style.display = 'flex';
    renderGradingInterface();
  };

  btnHwajak.addEventListener('click', () => selectElectiveSubject('hwajak'));
  btnEonmae.addEventListener('click', () => selectElectiveSubject('eonmae'));

  // --- Refresh Workspace Views ---
  const refreshWorkspace = () => {
    if (!currentQuestion) {
      wsEmpty.style.display = 'flex';
      wsContent.style.display = 'none';
      return;
    }
    
    wsEmpty.style.display = 'none';
    wsContent.style.display = 'flex';
    resultBanner.style.display = 'none';
    
    const formattedNum = String(currentQuestion).padStart(2, '0');
    wsCodeBadge.textContent = `코드: ${currentExam}${formattedNum}`;
    
    const examName = answerDatabase[currentExam].name;
    wsTitle.textContent = `${examName} ${currentQuestion}번`;

    // Reset elective selection styles
    btnHwajak.classList.remove('active');
    btnEonmae.classList.remove('active');

    // Common/Elective flow split
    if (currentQuestion < 35) {
      electivePanel.style.display = 'none';
      gradingPanel.style.display = 'flex';
      renderGradingInterface();
    } else {
      electivePanel.style.display = 'block';
      if (selectedElective) {
        selectElectiveSubject(selectedElective); // Restore state
      } else {
        gradingPanel.style.display = 'none';
      }
    }
  };

  // --- Render 1 to 5 Grading Choices ---
  const renderGradingInterface = () => {
    answersGrid.innerHTML = '';
    resultBanner.style.display = 'none';

    for (let i = 1; i <= 5; i++) {
      const opt = document.createElement('div');
      opt.className = 'answer-option';
      
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'grading-choice';
      radio.id = `answer-${i}`;
      radio.value = i;
      
      const label = document.createElement('label');
      label.htmlFor = `answer-${i}`;
      label.className = 'answer-btn-label';
      label.textContent = i;
      
      radio.addEventListener('change', () => {
        gradeAnswer(parseInt(radio.value));
      });
      
      opt.appendChild(radio);
      opt.appendChild(label);
      answersGrid.appendChild(opt);
    }
  };

  // --- Score Verification & Result Display ---
  const gradeAnswer = (userChoice) => {
    let correctAnswer = null;
    const examData = answerDatabase[currentExam];
    
    if (currentQuestion < 35) {
      correctAnswer = examData.common[currentQuestion - 1];
    } else {
      if (selectedElective === 'hwajak') {
        correctAnswer = examData.hwajak[currentQuestion - 35];
      } else if (selectedElective === 'eonmae') {
        correctAnswer = examData.eonmae[currentQuestion - 35];
      }
    }

    if (correctAnswer === null) return;

    if (userChoice === correctAnswer) {
      resultBanner.className = 'result-banner correct';
      resultIcon.textContent = '🎉';
      resultStatus.textContent = '정답입니다!';
      resultDetails.innerHTML = `정답인 <strong>${correctAnswer}번</strong>을 선택하셨습니다.`;
      resultBanner.style.display = 'flex';
    } else {
      resultBanner.className = 'result-banner incorrect';
      resultIcon.textContent = '❌';
      resultStatus.textContent = '오답입니다.';
      resultDetails.innerHTML = `선택하신 답안은 오답입니다. 이 문제의 정답은 <strong>${correctAnswer}번</strong>입니다.`;
      resultBanner.style.display = 'flex';
    }
  };

  // --- Search Handler ---
  const handleSearch = () => {
    const code = searchInput.value.trim();
    if (code.length !== 6 || isNaN(code)) {
      alert("올바른 6자리 숫자를 입력해주세요. (예: 261101)");
      return;
    }
    
    const prefix = code.substring(0, 4);
    const numStr = code.substring(4, 6);
    const num = parseInt(numStr);

    if (prefix !== '2611' && prefix !== '2706') {
      alert("등록되지 않은 시험 코드입니다.\n- 2026학년도 수능: 2611xx\n- 2027학년도 6월 모의평가: 2706xx");
      return;
    }

    if (num < 1 || num > 45) {
      alert("문항 번호는 01부터 45까지 입력해야 합니다.");
      return;
    }

    // Load exam and question
    selectExam(prefix);
    selectQuestion(num);
  };

  searchBtn.addEventListener('click', handleSearch);
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  });

  // --- Initialize Grid on Page Load ---
  renderGrid();
});
