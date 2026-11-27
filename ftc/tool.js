const obsPreferences = ObservationRecovery.preferences("FTC");


let timerInterval;
let seconds = 0;
let minutes = 0;
let isTimerRunning = false;
let isTimerPaused = false; 
let startTime;


let mainActionButton;
let resetStopButton;
let timerDisplay;
let showResultButton;
let getRecordButton;    
let getStatisticsButton;    
let getTimelineButton;
let getPieChartButton;
let getZipButton;   
let downloadDropdownToggle;
let threeDArray = [];          
let combinationTimes = [];     
let allBtnStartEnd = [];
let allBtnDuration = [];
let activeButtons = {
    work_div_0: null,
    work_div_1: null,
    work_div_2: null 
};
let currentCombinationStartTime = null;
let currentTimedCombinationKey = null;

let ftcInputName = [];
let ftcCategoryName = [];


const categorySetupDivs = [];
const categoryDisplayDivs = [];
const categoryTextSpans = [];
const categoryInput = [];
const addInputBtns = [];
const removeInputBtns = [];
const workDivs = [];



document.addEventListener('DOMContentLoaded', function () {
    mainActionButton = document.getElementById('mainActionButton');
    if (!mainActionButton) {
        void 0;
    }

    resetStopButton = document.getElementById('resetStop');
    if (!resetStopButton) {
        void 0;
    }

    timerDisplay = document.getElementById('timerDisplay');
    if (!timerDisplay) {
        void 0;
    }

    showResultButton = document.getElementById('showResultBtn');
    if (!showResultButton) {
        void 0;
    }

   
    downloadDropdownToggle = document.getElementById('download');
    if (!downloadDropdownToggle) {
        void 0;
    }
    
    getTimelineButton = document.getElementById('getTimeline');
    if (!getTimelineButton) {
        void 0;
    }

    getRecordButton = document.getElementById('getRecordData');
    if (!getRecordButton) {
        void 0;
    }

    getStatisticsButton = document.getElementById('getStatisticsData');
    if (!getStatisticsButton) {
        void 0;
    }

    getPieChartButton = document.getElementById('getPieChart');
    if (!getPieChartButton) {
        void 0;
    }
    
    getZipButton = document.getElementById('getAllFileZip');
    if (!getZipButton) {
        void 0;
    }


   
    ftcCategoryName = obsPreferences.ftcCategoryName ? JSON.parse(obsPreferences.ftcCategoryName) : [];
    ftcInputName = obsPreferences.ftcInputName ? JSON.parse(obsPreferences.ftcInputName) : [];
    for (let i = 0; i < 3; i++) {
        categorySetupDivs[i] = document.getElementById(`category_${i}_setup`);
        categoryDisplayDivs[i] = document.getElementById(`category_${i}_display`);
        categoryTextSpans[i] = document.getElementById(`category_${i}_text`);
        categoryInput[i] = document.getElementById(`category_${i}`);
        addInputBtns[i] = document.getElementById(`addInputBtn_${i}`);
        removeInputBtns[i] = document.getElementById(`removeInputBtn_${i}`);
        workDivs[i] = document.getElementById(`work_div_${i}`);

       
        if (addInputBtns[i]) {
            void 0;
            addInputBtns[i].addEventListener('click', function () {
                const categoryIndex = parseInt(this.dataset.categoryIndex);
                addInput(workDivs[categoryIndex], categoryIndex, false);
            });
        }

        if (removeInputBtns[i]) {
            removeInputBtns[i].addEventListener('click', function () {
                const categoryIndex = parseInt(this.dataset.categoryIndex);
                removeInput(categoryIndex);
            });
        }

       
        if (obsPreferences.ftcCategoryName) {
            categoryInput[i].value = ftcCategoryName[i];
        }

       
        if (workDivs[i] && workDivs[i].children.length === 0 && obsPreferences.ftcInputName === undefined) {
            addInput(workDivs[i], i, false);
            addInput(workDivs[i], i, false);
        } else {
            for (let j = 0; j < ftcInputName[i].length; j++) {
                addInput(workDivs[i], i, true);
            }
        }
    }

   
    if (mainActionButton) {
        mainActionButton.addEventListener('click', toggleMainAction);
    }

   
    if (resetStopButton) {
        resetStopButton.addEventListener('click', () => {
            if (!mainActionButton.disabled || confirm('Clear the current observation records?')) fullResetToSetup();
        });
    }

    if (showResultButton) {
        showResultButton.addEventListener('click', showResult);
    }
    if (getStatisticsButton) {
        getStatisticsButton.addEventListener('click', generateStatisticsExcel);
    }
    if (getRecordButton) {
        getRecordButton.addEventListener('click', generateRecordExcel);
    }
    if (getTimelineButton) {
        getTimelineButton.addEventListener('click', downloadTimeline);
    }
    if (getPieChartButton) {
        getPieChartButton.addEventListener('click', downloadPieChart);
    }
    if (getZipButton) {
        getZipButton.addEventListener('click', downloadZipFile);
    }
   
   
    resetAndInitializeCombinations();
});


function updateTimer() {
    seconds++;
    minutes = Math.floor(seconds / 60);
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(seconds % 60).padStart(2, '0');
    timerDisplay.textContent = `${formattedMinutes}:${formattedSeconds}`;
}


function toggleMainAction() {
    if (!isTimerRunning) {
        startObservation();
    } else /* if (isTimerRunning && !isTimerPaused) {
        pauseTimer();
    } else if (!isTimerRunning && isTimerPaused) {
        resumeTimer();
    } */ {
        stopObservation();
    }
}


function startObservation() {
    ftcCategoryName = [];
    ftcInputName = [];
    var time = new Date();
    var h = time.getHours() < 10 ? "0" + time.getHours() : time.getHours();
    var m = time.getMinutes() < 10 ? "0" + time.getMinutes() : time.getMinutes();
    startTime = h + ":" + m;

    timerInterval = setInterval(updateTimer, 1000);
    isTimerRunning = true;
    isTimerPaused = false;

    mainActionButton.textContent = 'Stop';
    mainActionButton.classList.remove('btn-primary');
    mainActionButton.classList.add('btn-warning');

    //resetStopButton.textContent = 'Stop';
    resetStopButton.disabled = true;

    addInputBtns.forEach(btn => btn.classList.add('d-none'));
    removeInputBtns.forEach(btn => btn.classList.add('d-none'));

    for (let i = 0; i < 3; i++) {
        const categoryInput = document.getElementById(`category_${i}`);
        if (categoryInput) {
            categoryTextSpans[i].textContent = categoryInput.value || `Category${i + 1}`;
            categorySetupDivs[i].classList.add('d-none');
            categoryDisplayDivs[i].classList.remove('d-none');

            ftcCategoryName.push(categoryTextSpans[i].textContent);
        }
    }

    for (let i = 0; i < 3; i++) {
        const currentWorkDiv = workDivs[i];
        ftcInputName.push([]);
        if (currentWorkDiv) {
            if (currentWorkDiv.classList.contains('row-cols-1')) {
                currentWorkDiv.classList.remove('row-cols-1', 'gap-2');
                currentWorkDiv.classList.add('flex-wrap');

                Array.from(currentWorkDiv.children).forEach(childDiv => {
                    const originalInput = childDiv.querySelector('input');
                    const originalLabel = childDiv.querySelector('label');

                    if (originalInput && originalLabel) {
                        const buttonText = originalInput.value || originalInput.placeholder || originalLabel.textContent;
                        const newButton = document.createElement('button');
                        newButton.type = 'button';
                        let btnColorClass = '';
                        if (i === 0) btnColorClass = 'btn-outline-primary';
                        else if (i === 1) btnColorClass = 'btn-outline-success';
                        else if (i === 2) btnColorClass = 'btn-outline-danger';

                        newButton.className = `btn btn-lg ${btnColorClass} mb-2`;
                        newButton.textContent = buttonText;
                        newButton.dataset.categoryIndex = i;

                        ftcInputName[i].push(buttonText);

                        currentWorkDiv.replaceChild(newButton, childDiv);
                    }
                });
            }
            obsPreferences.ftcCategoryName = JSON.stringify(ftcCategoryName);
            obsPreferences.ftcInputName = JSON.stringify(ftcInputName);
            toggleWorkButtons(true);
        }
    }
   
    resetAndInitializeCombinations();
    toggleShowDownloadButtons(false);
    void 0;
}


/* function pauseTimer() {
    clearInterval(timerInterval);
    isTimerRunning = false;
    isTimerPaused = true;
    updateCombinationDuration();

    mainActionButton.textContent = 'RESUME';
    mainActionButton.classList.remove('btn-warning');
    mainActionButton.classList.add('btn-info');

    toggleWorkButtons(false);
    toggleShowDownloadButtons(false);
    void 0;
}


function resumeTimer() {
    timerInterval = setInterval(updateTimer, 1000);
    isTimerRunning = true;
    isTimerPaused = false;

    mainActionButton.textContent = 'PAUSE';
    mainActionButton.classList.remove('btn-info');
    mainActionButton.classList.add('btn-warning');

    toggleWorkButtons(true);
    toggleShowDownloadButtons(false);
    void 0;
} */


function toggleWorkButtons(enable) {
    for (let i = 0; i < 3; i++) {
        const currentWorkDiv = workDivs[i];
        if (currentWorkDiv) {
            Array.from(currentWorkDiv.querySelectorAll('button')).forEach(button => {
                button.disabled = !enable;
                if (!enable) {
                    button.classList.add('disabled');
                } else {
                    button.classList.remove('disabled');
                }
            });
        }
    }
}


function stopObservation() {
   
    for (let i = 0; i < 3; i++) {
        if (activeButtons[`work_div_${i}`] != null) {
            let lastBtnIndex = activeButtons[`work_div_${i}`];
            allBtnStartEnd[i][lastBtnIndex].push(seconds);
            allBtnDuration[i][lastBtnIndex] += seconds - allBtnStartEnd[i][lastBtnIndex][allBtnStartEnd[i][lastBtnIndex].length - 2];
        }
    }
    clearInterval(timerInterval);
    isTimerRunning = false;
    isTimerPaused = false;

   
    updateCombinationDuration();



    if (timerDisplay) {
        timerDisplay.textContent = '00:00';
    }

   
    if (mainActionButton) {
        mainActionButton.textContent = 'Start';
        mainActionButton.classList.remove('btn-warning', 'btn-info');
        mainActionButton.classList.add('btn-primary');
        mainActionButton.disabled = true;
    }

   
    if (resetStopButton) {
        resetStopButton.disabled = false;
    }

   
    addInputBtns.forEach(btn => { if (btn) btn.classList.add('d-none'); });
    removeInputBtns.forEach(btn => { if (btn) btn.classList.add('d-none'); });

   
   

   
    toggleWorkButtons(false);

   
    toggleShowDownloadButtons(true);

   
    generateFinalReport();

    void 0;
}


function fullResetToSetup() {
    clearInterval(timerInterval);
    isTimerRunning = false;
    isTimerPaused = false;
    seconds = 0;
    minutes = 0;
    if (timerDisplay) {
        timerDisplay.textContent = '00:00';
    }

   
    if (mainActionButton) {
        mainActionButton.textContent = 'Start';
        mainActionButton.classList.remove('btn-warning', 'btn-info');
        mainActionButton.classList.add('btn-primary');
        mainActionButton.disabled = false;
    }

   
    if (resetStopButton) {
        resetStopButton.textContent = 'Reset';
        resetStopButton.classList.remove('btn-secondary');
        resetStopButton.classList.add('btn-danger');
        resetStopButton.disabled = false;
    }


   
    addInputBtns.forEach(btn => { if (btn) btn.classList.remove('d-none'); });
    removeInputBtns.forEach(btn => { if (btn) btn.classList.remove('d-none'); });

   
    for (let i = 0; i < 3; i++) {
        if (categorySetupDivs[i] && categoryDisplayDivs[i]) {
            categorySetupDivs[i].classList.remove('d-none');
            categoryDisplayDivs[i].classList.add('d-none');
        }
        const categoryInput = document.getElementById(`category_${i}`);
        if (obsPreferences.ftcCategoryName) {
            categoryInput.value = JSON.parse(obsPreferences.ftcCategoryName)[i];
        } else {
            categoryInput.value = `Category${i + 1}`;
        }
    }

   
    for (let i = 0; i < 3; i++) {
        const currentWorkDiv = workDivs[i];
        if (currentWorkDiv) {
           
            while (currentWorkDiv.firstChild) {
                currentWorkDiv.removeChild(currentWorkDiv.firstChild);
            }
           
            currentWorkDiv.classList.remove('btn-group', 'flex-wrap');
            currentWorkDiv.classList.add('row-cols-1', 'gap-2');

           
            if (obsPreferences.ftcInputName === undefined) {
                addInput(workDivs[i], i, false);
                addInput(workDivs[i], i, false);
            } else {
                for (let j = 0; j < ftcInputName[i].length; j++) {
                    addInput(workDivs[i], i, true);
                }
            }
        }
    }
   
    clearTimeline();

   
    clearPieChart();

   
    toggleShowDownloadButtons(false);

   
    resetAndInitializeCombinations();

    void 0;
}



function handleCategoryButtonClick(event) {
   
    if (!isTimerRunning || isTimerPaused) {
        void 0;
        return;
    }

    const clickedButton = event.currentTarget;
    const categoryIndex = parseInt(clickedButton.dataset.categoryIndex);
    const buttonIndex = parseInt(clickedButton.dataset.buttonIndex);    

   
   

   
    const currentWorkDivButtons = getButtonsInWorkDiv(workDivs[categoryIndex]);
    currentWorkDivButtons.forEach(btn => {
        btn.classList.remove('active-selected-button');
    });

   
    if (activeButtons[`work_div_${categoryIndex}`] === buttonIndex) {
        activeButtons[`work_div_${categoryIndex}`] = null;
        allBtnStartEnd[categoryIndex][buttonIndex].push(seconds);
        allBtnDuration[categoryIndex][buttonIndex] += seconds - allBtnStartEnd[categoryIndex][buttonIndex][allBtnStartEnd[categoryIndex][buttonIndex].length - 2];
    } else {
        if (activeButtons[`work_div_${categoryIndex}`] != null) {
            let lastBtnIndex = activeButtons[`work_div_${categoryIndex}`];
            allBtnStartEnd[categoryIndex][lastBtnIndex].push(seconds);
            allBtnDuration[categoryIndex][lastBtnIndex] += seconds - allBtnStartEnd[categoryIndex][lastBtnIndex][allBtnStartEnd[categoryIndex][lastBtnIndex].length - 2];
        }
        allBtnStartEnd[categoryIndex][buttonIndex].push(seconds);
        clickedButton.classList.add('active-selected-button');
        activeButtons[`work_div_${categoryIndex}`] = buttonIndex;
    }

    void 0;
    void 0;

   
   
    updateCombinationDuration();
}



function addInput(targetDivElement, categoryIndex, isInitial) {
    if (!targetDivElement) {
        void 0;
        return;
    }

    if (targetDivElement.children.length >= 6) {
        alert('Each category can have up to six items.');
        return;
    }

    if (isInitial) {
        if (targetDivElement.children.length >= ftcInputName[categoryIndex].length) {
            return;
        }
    }

    const categoryInputId = `category_${categoryIndex}`;
    const categoryInputValue = `Button ${targetDivElement.children.length + 1}`;

   
    const fragment = document.createDocumentFragment();

    const newDiv = document.createElement('div');
    newDiv.className = 'form-floating col-lg-12 mb-2';

    const newInput = document.createElement('input');
    newInput.type = 'text';
    newInput.className = 'form-control border';

    if (categoryIndex === 0) {
        newInput.classList.add('border-primary');
    } else if (categoryIndex === 1) {
        newInput.classList.add('border-success');
    } else if (categoryIndex === 2) {
        newInput.classList.add('border-danger');
    }
    newInput.value = isInitial ? ftcInputName[categoryIndex][targetDivElement.children.length] : "";

    newInput.id = `${categoryInputId}_dynamic_${targetDivElement.children.length}`;
    newInput.placeholder = categoryInputValue || `New item`;
    newInput.maxLength = 20;

    const newLabel = document.createElement('label');
    newLabel.htmlFor = newInput.id;


    newLabel.textContent = categoryInputValue || `New item`;

    newDiv.appendChild(newInput);
    newDiv.appendChild(newLabel);

    fragment.appendChild(newDiv);

    targetDivElement.appendChild(fragment);
}

function removeInput(categoryIndex) {
    const targetDivId = `work_div_${categoryIndex}`;
    const targetDiv = document.getElementById(targetDivId);

    if (!targetDiv) {
        console.error(`Target div with ID ${targetDivId} not found.`);
        return;
    }

    if (targetDiv.children.length <= 2) {
        alert('Each category needs at least two items.');
        return;
    }

    if (targetDiv.lastElementChild) {
        targetDiv.removeChild(targetDiv.lastElementChild);
    }
   
    //resetAndInitializeCombinations();
}

function getDeviceType() {
    const ua = navigator.userAgent.toLowerCase();

   
   
   
    if (/(ipad|tablet|(android(?!.*mobile))|(windows(?!.*phone)(.*touch))|kindle|playbook|silk|(puffin(?!.*(IP|AP|WP))))/.test(ua)) {
        return 'T';
    }
   
   
    if (/(mobi|ipod|iphone|android|avantgo|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|iris|kindle|lge |maemo|midp|opera mini|palm|psp|phone|playbook|plucker|pocket|psp|symbian|treo|up.browser|up.link|vodafone|wap|windows ce|windows phone|xda|xiino)/.test(ua)) {
        return 'M';
    }
   
    return 'D';
}


function getDeviceTypeModern() {
   
    if (navigator.userAgentData) {
        if (navigator.userAgentData.mobile) {
           
           
           
            const ua = navigator.userAgent.toLowerCase();
            if (/(ipad|tablet|(android(?!.*mobile)))/.test(ua)) {
                return 'T';
            }
            return 'M';
        } else {
            return 'D';
        }
    }
    return null;
}

/*
 *	info window control
 */
(function () {
    const modal = document.getElementById('myModal');
    const btn = document.getElementById("infoButton");
    const span = modal.querySelector(".close-button");

   
    if (!modal || !btn || !span) {
        console.error("Modal elements not found. Please check IDs and classes.");
        return;
    }

   
    btn.addEventListener('click', () => {
        modal.style.display = "flex";
    });

   
    span.addEventListener('click', () => {
        modal.style.display = "none";
    });

   
    window.addEventListener('click', (event) => {
       
        if (event.target === modal) {
            modal.style.display = "none";
        }
    });

   
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' || event.key === 'Esc') {
            if (modal.style.display === "block") {
                modal.style.display = "none";
            }
        }
    });
})();


/**
 * 獲取指定 workDiv 內所有按鈕的參考.
 * 這個函數會根據你的按鈕實際如何添加到 workDiv 中進行調整.
 * 目前假設按鈕是直接子元素或其一層內的子元素.
 * @param {HTMLElement} divElement workDiv 的 DOM 元素
 * @returns {HTMLElement[]} 包含所有找到的按鈕元素的陣列
 */
function getButtonsInWorkDiv(divElement) {
    if (!divElement) return [];
    const buttons = [];
   
    for (let i = 0; i < divElement.children.length; i++) {
        const child = divElement.children[i];
        if (child.tagName === 'BUTTON') {
            buttons.push(child);
        } else {
            const nestedButton = child.querySelector('button');
            if (nestedButton) {
                buttons.push(nestedButton);
            }
        }
    }
    return buttons;
}


/**
 * 檢查並記錄當前活躍組合的持續時間.
 * 這個函數會在任何一個 workDiv 的按鈕狀態改變時, 或計時器 Start/Stop 時被呼叫.
 */
function updateCombinationDuration() {
    const idx0 = activeButtons.work_div_0;
    const idx1 = activeButtons.work_div_1;
    const idx2 = activeButtons.work_div_2;

    const currentActiveKey = (idx0 !== null && idx1 !== null && idx2 !== null) ? `${idx0}_${idx1}_${idx2}` : null;

    // Case 1: A combination *was* being timed (currentTimedCombinationKey is not null),
    //         AND it's either no longer a valid combination (currentActiveKey is null),
    //         OR it's a *different* valid combination (currentActiveKey !== currentTimedCombinationKey),
    //         OR the timer has stopped (!isTimerRunning).
    if (currentTimedCombinationKey !== null &&
        (currentActiveKey === null || currentActiveKey !== currentTimedCombinationKey || !isTimerRunning)) {

        const duration = seconds - currentCombinationStartTime;

       
        const [prevIdx0, prevIdx1, prevIdx2] = currentTimedCombinationKey.split('_').map(Number);

       
        if (threeDArray[prevIdx0] && threeDArray[prevIdx0][prevIdx1] && typeof threeDArray[prevIdx0][prevIdx1][prevIdx2] === 'number') {
            combinationTimes[prevIdx0][prevIdx1][prevIdx2] += duration === 0 ? 1 : duration;
            threeDArray[prevIdx0][prevIdx1][prevIdx2]++;
            void 0;
        } else {
            console.warn(`[DEBUG updateCombinationDuration] Combination index is out of range.` +
                `Indices from key: ${currentTimedCombinationKey}. ` +
                `This happened for a combination that was actively being timed.`);
        }

       
        currentCombinationStartTime = null;
        currentTimedCombinationKey = null;
    }

    // Case 2: A new, complete combination is active (currentActiveKey is not null),
    //         AND the timer is running (isTimerRunning),
    //         AND it's not currently being timed (currentCombinationStartTime === null).
   
    if (currentActiveKey !== null && isTimerRunning && currentCombinationStartTime === null) {
        currentCombinationStartTime = seconds;
        currentTimedCombinationKey = currentActiveKey;
        void 0;
        console.log(`[DEBUG updateCombinationDuration] currentCombinationStartTime set to: ${currentCombinationStartTime}, currentTimedCombinationKey set to: ${currentTimedCombinationKey}`);
    } else if (currentActiveKey !== null && isTimerRunning && currentCombinationStartTime !== null && currentTimedCombinationKey === currentActiveKey) {
        console.log(`[DEBUG updateCombinationDuration] Same combination active and timed. Do nothing.`);
    }
}

/**
 * 重置或初始化三維陣列 (Count和時間), 並重新綁定按鈕事件.
 * 應該在頁面載入時和 Reset 按鈕點擊時呼叫.
 * 這個函數也會移除所有按鈕的選中狀態.
 */
function resetAndInitializeCombinations() {
   
   
    const len0 = workDivs[0] ? workDivs[0].children.length : 0;
    const len1 = workDivs[1] ? workDivs[1].children.length : 0;
    const len2 = workDivs[2] ? workDivs[2].children.length : 0;
    const totalLen = len0 + len1 + len2;

   
    threeDArray = [];
    for (let i = 0; i < len0; i++) {
        const dim1 = [];
        for (let j = 0; j < len1; j++) {
            const dim2 = [];
            for (let k = 0; k < len2; k++) {
                dim2.push(0);
            }
            dim1.push(dim2);
        }
        threeDArray.push(dim1);
    }

   
    combinationTimes = [];
    for (let i = 0; i < len0; i++) {
        const dim1 = [];
        for (let j = 0; j < len1; j++) {
            const dim2 = [];
            for (let k = 0; k < len2; k++) {
                dim2.push(0);
            }
            dim1.push(dim2);
        }
        combinationTimes.push(dim1);
    }

    allBtnStartEnd = [];
    for (let i = 0; i < 3; i++) {
        const dim1 = [];
        for (let j = 0; j < (workDivs[i] ? workDivs[i].children.length : 0); j++) {
            const dim2 = [];
            dim1.push(dim2);
        }
        allBtnStartEnd.push(dim1);
    }

    allBtnDuration = [];
    for (let i = 0; i < 3; i++) {
        const dim1 = [];
        for (let j = 0; j < (workDivs[i] ? workDivs[i].children.length : 0); j++) {
            dim1.push(0);
        }
        allBtnDuration.push(dim1);
    }

    void 0;

   
    activeButtons = { work_div_0: null, work_div_1: null, work_div_2: null };
    currentCombinationStartTime = null;
    currentTimedCombinationKey = null;

   
   
    [
        { div: workDivs[0], key: 'work_div_0' },
        { div: workDivs[1], key: 'work_div_1' },
        { div: workDivs[2], key: 'work_div_2' }
    ].forEach(item => {
        if (item.div) {
           
            const currentButtonsInDiv = getButtonsInWorkDiv(item.div);
            currentButtonsInDiv.forEach((button, index) => {
               
                button.removeEventListener('click', handleCategoryButtonClick);
                button.classList.remove('active-selected-button');
               
                button.addEventListener('click', handleCategoryButtonClick);
               
                button.dataset.categoryIndex = item.key.replace('work_div_', '');
                button.dataset.buttonIndex = index;
            });
        }
    });

    void 0;
}

/**
 * 最終報告生成 (在 Stop 或需要時呼叫)
 */
function generateFinalReport() {
    void 0;
   
    const buttons0 = workDivs[0] ? getButtonsInWorkDiv(workDivs[0]) : [];
    const buttons1 = workDivs[1] ? getButtonsInWorkDiv(workDivs[1]) : [];
    const buttons2 = workDivs[2] ? getButtonsInWorkDiv(workDivs[2]) : [];

    let hasData = false;
    for (let i = 0; i < threeDArray.length; i++) {
        for (let j = 0; j < threeDArray[i].length; j++) {
            for (let k = 0; k < threeDArray[i][j].length; k++) {
                const count = threeDArray[i][j][k];
                const totalTime = combinationTimes[i][j][k];

                if (count > 0 || totalTime > 0) {
                    hasData = true;
                    const btn0Text = buttons0[i] ? buttons0[i].textContent.trim() : `WorkDiv0-Button${i}`;
                    const btn1Text = buttons1[j] ? buttons1[j].textContent.trim() : `WorkDiv1-Button${j}`;
                    const btn2Text = buttons2[k] ? buttons2[k].textContent.trim() : `WorkDiv2-Button${k}`;

                    console.log(
                        `Combination: [${btn0Text}]-[${btn1Text}]-[${btn2Text}] | ` +
                        `Count: ${count} | ` +
                        `Total duration: ${totalTime.toFixed(2)} seconds`
                    );
                }
            }
        }
    }
    if (!hasData) {
        void 0;
    }
    console.log("----------------------");
}


function toggleShowDownloadButtons(enable) {
    if (showResultButton) {
        showResultButton.disabled = !enable;
        if (!enable) {
            showResultButton.classList.add('disabled');
        } else {
            showResultButton.classList.remove('disabled');
        }
    }
   
    if (downloadDropdownToggle) {
        downloadDropdownToggle.disabled = !enable;
        if (!enable) {
            downloadDropdownToggle.classList.add('disabled');
        } else {
            downloadDropdownToggle.classList.remove('disabled');
        }
    }
}


document.addEventListener("DOMContentLoaded", () => {
    const {el, obj, num, str, list, clock} = ObservationRecovery;
    function matrixType(matrix, sizes) {
        return list(matrix, row => list(row, plane => list(plane, num, sizes[2], sizes[2]),
            sizes[1], sizes[1]), sizes[0], sizes[0]);
    }
    ObservationRecovery.install("FTC", {
        config: () => mainActionButton.disabled || isTimerRunning || isTimerPaused
            ? {categories: ftcCategoryName, names: ftcInputName}
            : {categories: [0,1,2].map(i => el("category_" + i).value),
                names: workDivs.map(div => Array.from(div.querySelectorAll("input"), field => field.value))},
        validConfig: c => obj(c) && list(c.categories, str, 3, 3) &&
            list(c.names, group => list(group, str, 2, 6), 3, 3),
        apply(c) {
            ftcCategoryName = c.categories;
            ftcInputName = c.names;
            obsPreferences.ftcCategoryName = JSON.stringify(c.categories);
            obsPreferences.ftcInputName = JSON.stringify(c.names);
            fullResetToSetup();
        },
        capture: () => mainActionButton.disabled || isTimerRunning || isTimerPaused ?
            {phase: mainActionButton.disabled ? "stopped" : "active",
                data: {seconds, startTime, threeDArray, combinationTimes, allBtnStartEnd, allBtnDuration,
                    activeButtons, currentCombinationStartTime, currentTimedCombinationKey}} : null,
        validState(s,c) {
            const sizes = c.names.map(group => group.length);
            return obj(s) && num(s.seconds) && str(s.startTime) &&
                matrixType(s.threeDArray, sizes) && matrixType(s.combinationTimes, sizes) &&
                list(s.allBtnStartEnd, Array.isArray, 3, 3) &&
                s.allBtnStartEnd.every((group,i) => list(group, marks => list(marks, num), sizes[i], sizes[i])) &&
                list(s.allBtnDuration, Array.isArray, 3, 3) &&
                s.allBtnDuration.every((group,i) => list(group, num, sizes[i], sizes[i])) &&
                obj(s.activeButtons) && sizes.every((size,i) => {
                    const index = s.activeButtons["work_div_" + i];
                    return index === null || num(index) && index < size;
                }) && (s.currentCombinationStartTime === null || num(s.currentCombinationStartTime)) &&
                (s.currentTimedCombinationKey === null || str(s.currentTimedCombinationKey) && /^[0-5]_[0-5]_[0-5]$/.test(s.currentTimedCombinationKey));
        },
        reset: () => fullResetToSetup(),
        restore(s, phase) {
            startObservation();
            clearInterval(timerInterval);
            if (phase === "stopped") stopObservation();
            ({seconds, startTime, threeDArray, combinationTimes, allBtnStartEnd, allBtnDuration,
                activeButtons, currentCombinationStartTime, currentTimedCombinationKey} = s);
            minutes = Math.floor(seconds / 60);
            timerDisplay.textContent = clock(seconds);
            if (phase === "active") {
                workDivs.forEach((div,i) => {
                    const active = activeButtons["work_div_" + i];
                    const button = getButtonsInWorkDiv(div)[active];
                    if (button) button.classList.add("active-selected-button");
                });
            }
        },
        resume: () => { timerInterval = setInterval(updateTimer, 1000); }
    });
});
