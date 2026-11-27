let timelineColors = ["#0d6efd", "#198754", "#dc3545"];
let pieChartColors = [["#70b3ff", "#1c58bb", "#5495e9", "#89c0ff", "#3876d2", "#003495"],["#90e190","#248724","#6cc36c","#b4ffb4","#48a548","#006900"],["#e15050","#871414","#c33c3c","#ff6464","#a52828","#690000"]];

var filename = new Date().toLocaleDateString().replace(/[^0-9A-Za-z\u4e00-\u9fa5-]/g, '_').replace(/\s/g, '');
document.getElementById("filename").value = filename;

function showResult() {
    // check if canvas exists and if not, create it
    createTimeline();
    createPieChart();
}

function createTimeline() {
    clearTimeline();

    const divTimeline = document.getElementById("divTimeline");
    if (!divTimeline) {
        void 0;
        return;
    }

    const allButtons = [];
    for (let i = 0; i < workDivs.length; i++) {
        if (workDivs[i]) {
            allButtons.push(...getButtonsInWorkDiv(workDivs[i]));
        }
    }

    const labels = allButtons.map(btn => btn.textContent.trim());
    const numOfButtons = labels.length;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.id = "canvas";
    divTimeline.appendChild(canvas);

    let maxLabelWidth = 0;
    ctx.font = '12px sans-serif';
    for (const label of labels) {
        const currentWidth = ctx.measureText(label).width;
        if (currentWidth > maxLabelWidth) {
            maxLabelWidth = currentWidth;
        }
    }

    const PIXEL_PER_MINUTE = 20;
    const PLOT_MARGIN_LEFT = 50;
    const CANVAS_PADDING_RIGHT = 100;

    const plotWidth = Math.ceil(seconds / 60) * PIXEL_PER_MINUTE;
    const canvasWidth = plotWidth + maxLabelWidth + PLOT_MARGIN_LEFT + CANVAS_PADDING_RIGHT;
    canvas.width = canvasWidth;

    const TOP_MARGIN = 50;
    const BAR_HEIGHT = 30;
   
    const Y_OFFSET_FROM_X_AXIS = 0;

   
   
    const plotHeight = (numOfButtons * BAR_HEIGHT) + Y_OFFSET_FROM_X_AXIS;
    const canvasHeight = plotHeight + 2 * TOP_MARGIN;
    canvas.height = canvasHeight;

    const plotStartX = maxLabelWidth + PLOT_MARGIN_LEFT;

   
    const buttonPositionsY = [];
    for (let i = 0; i < numOfButtons; i++) {
       
        buttonPositionsY.push(TOP_MARGIN + i * BAR_HEIGHT);
    }

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    console.log(`Canvas dimensions: Width=${canvas.width}, Height=${canvas.height}`);
    ctx.fillStyle = "black";

    ctx.lineWidth = 1;
    ctx.strokeStyle = "#000000";
    ctx.beginPath();
    ctx.moveTo(plotStartX, plotHeight + TOP_MARGIN);
    ctx.lineTo(plotStartX + plotWidth, plotHeight + TOP_MARGIN);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(plotStartX, plotHeight + TOP_MARGIN);
    ctx.lineTo(plotStartX, TOP_MARGIN);
    ctx.stroke();

    ctx.font = '12px sans-serif';
    const TICK_LENGTH_Y = 12;
    const LABEL_OFFSET_Y = 10;
    const FONT_OFFSET_Y = 5;

    for (let i = 0; i < numOfButtons; i++) {
        const txt = labels[i];
       
        ctx.fillText(txt, plotStartX - (ctx.measureText(txt).width + LABEL_OFFSET_Y), buttonPositionsY[i] + BAR_HEIGHT / 2 + FONT_OFFSET_Y);

        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "#000000";
       
        ctx.moveTo(plotStartX - TICK_LENGTH_Y / 2, buttonPositionsY[i] + BAR_HEIGHT / 2);
        ctx.lineTo(plotStartX + TICK_LENGTH_Y / 2, buttonPositionsY[i] + BAR_HEIGHT / 2);
        ctx.stroke();
    }

    ctx.font = '12px sans-serif';
    ctx.fillText('Category', maxLabelWidth, TOP_MARGIN - 5);
   
    ctx.fillText('Mins', plotStartX + plotWidth + 10, plotHeight + TOP_MARGIN + 25);
    ctx.fillText(startTime, plotStartX - 15, plotHeight + TOP_MARGIN + 25);

    const PIXEL_PER_SECOND = PIXEL_PER_MINUTE / 60;
    const TICK_LENGTH_X = 10;

    for (let i = 0; i <= plotWidth / PIXEL_PER_MINUTE; i++) {
        const xPos = plotStartX + PIXEL_PER_MINUTE * i;

        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
        ctx.strokeStyle = "#000000";
       
        ctx.moveTo(xPos, plotHeight + TOP_MARGIN);
        ctx.lineTo(xPos, plotHeight + TOP_MARGIN + TICK_LENGTH_X);
        ctx.stroke();

        if (i > 0) {
            ctx.beginPath();
            if (i % 5 === 0) {
                ctx.strokeStyle = "#8c8c8c";
                ctx.setLineDash([]);
                ctx.font = '12px sans-serif';
                ctx.fillText(i, xPos - 5, plotHeight + TOP_MARGIN + 25);
            } else {
                ctx.strokeStyle = "#cccccc";
                ctx.setLineDash([2, 2]);
            }
            ctx.moveTo(xPos, plotHeight + TOP_MARGIN - 2);
            ctx.lineTo(xPos, TOP_MARGIN);
            ctx.stroke();
        }
    }
    ctx.setLineDash([]);

    const imgObject = document.getElementById("logo");
    if (imgObject) {
        const LOGO_WIDTH = 50;
        const LOGO_HEIGHT = 18;
        ctx.drawImage(imgObject, canvasWidth - LOGO_WIDTH - 5, 5, LOGO_WIDTH, LOGO_HEIGHT);
    } else {
        void 0;
    }

    ctx.fillStyle = "Black";
    ctx.font = '12px sans-serif';
    const filenameTxt = `FTC_${document.getElementById("filename")?.value || 'unknown'}_timeline`;
    ctx.fillText(filenameTxt, 10, 25);

    let posIndex = 0;
    for (let i = 0; i < 3; i++) {
        if (!allBtnStartEnd[i] || !ftcInputName[i] || allBtnStartEnd[i].length !== ftcInputName[i].length) {
            void 0;
            if (ftcInputName[i]) {
                posIndex += ftcInputName[i].length;
            }
            continue;
        }

        for (let j = 0; j < allBtnStartEnd[i].length; j++) {
            const records = allBtnStartEnd[i][j];
            let totalDuration = 0;

            if (records && records.length > 0) {
                for (let k = 0; k < records.length; k += 2) {
                    const start = records[k];
                    const stop = records[k + 1];

                    if (typeof start === 'number' && typeof stop === 'number' && stop >= start) {
                        const duration = stop - start;
                        totalDuration += duration;

                        ctx.fillStyle = timelineColors[i];
                       
                        ctx.fillRect(plotStartX + start * PIXEL_PER_SECOND, buttonPositionsY[posIndex], duration * PIXEL_PER_SECOND, BAR_HEIGHT);
                    } else {
                        void 0;
                    }
                }
            } else {
                void 0;
            }

            ctx.fillStyle = "Black";
            ctx.font = '12px sans-serif';
           
            ctx.fillText(sec2time(totalDuration), plotStartX + plotWidth + 20, buttonPositionsY[posIndex] + BAR_HEIGHT / 2 + 2.5);

            posIndex++;
        }
    }

    canvas.addEventListener('click', function () {
        window.open().document.write('<img style="max-width: 100%;" src="' + canvas.toDataURL() + '" />');
    }, false);

    window.scrollTo(0, document.body.scrollHeight);
}

function clearTimeline() {
    const canvasElement = document.getElementById("canvas");

   
    if (!canvasElement) {
        return;
    }

   
    canvasElement.parentNode.removeChild(canvasElement);
}

function createPieChart() {
    const piechartDiv = document.getElementById("divPieChart");
    if (!piechartDiv) {
        void 0;
        return;
    }

    while (piechartDiv.firstChild) {
        piechartDiv.removeChild(piechartDiv.lastChild);
    }

   
    const PIE_RADIUS = 150;
    const PIE_TOP_MARGIN = 60;
    const PIE_BOTTOM_MARGIN = 65;
    const INFO_TEXT_FONT_SIZE = 16;
    const INFO_TEXT_LINE_HEIGHT = 25;
    const INFO_BOX_SIZE = 15;
    const INFO_BOX_TEXT_MARGIN = 8;
    const LABEL_OFFSET_FROM_PIE = 15;
    const LABEL_MAX_ITERATIONS = 100;

    for (let i = 0; i < ftcCategoryName.length; i++) {
        const categoryDurations = allBtnDuration[i];
        const categoryNames = ftcInputName[i];

        if (!categoryDurations || !categoryNames || categoryDurations.length !== categoryNames.length) {
            void 0;
            continue;
        }

        const totalCategoryTime = categoryDurations.reduce((sum, duration) => sum + duration, 0);

        if (totalCategoryTime === 0) {
            void 0;
            continue;
        }

        const singlePieDiv = document.createElement("div");
        singlePieDiv.className = "d-flex justify-content-center mb2 d-none";
        singlePieDiv.id = `divpc_${i}`;

        const canvas = document.createElement("canvas");
        canvas.className = "img-fluid";
        singlePieDiv.appendChild(canvas);

        const ctx = canvas.getContext("2d");

       
        let maxLegendItemWidth = 0;

        ctx.font = `${INFO_TEXT_FONT_SIZE}px sans-serif`;

        const validPieSlices = [];
        let currentAngleForCalc = -0.5 * Math.PI;
        categoryDurations.forEach((duration, index) => {
            if (duration > 0) {
                const arcScale = duration / totalCategoryTime;
                const legendText = `${categoryNames[index]}, ${sec2time(duration)}, ${Math.round(arcScale * 1000) / 10}%`;
                const textWidth = ctx.measureText(legendText).width;

                const currentItemWidth = INFO_BOX_SIZE + INFO_BOX_TEXT_MARGIN + textWidth;
                if (currentItemWidth > maxLegendItemWidth) {
                    maxLegendItemWidth = currentItemWidth;
                }

               
                const midAngle = currentAngleForCalc + (arcScale * Math.PI);

                validPieSlices.push({
                    duration: duration,
                    name: categoryNames[index],
                    arcScale: arcScale,
                    color: pieChartColors[i][index % pieChartColors[i].length],
                    legendText: legendText,
                    textWidth: textWidth,
                    midAngle: midAngle,
                    originalX: 0,
                    originalY: 0,
                    finalX: 0,
                    finalY: 0,
                    minY: 0,
                    maxY: 0,
                    positionType: 'side'
                });
                currentAngleForCalc += (2 * arcScale * Math.PI);
            }
        });

       
       
       
        const BOTTOM_ANGLE_START = 0.25 * Math.PI;
        const BOTTOM_ANGLE_END = 0.75 * Math.PI;

        let sideLegends = [];
        let bottomLegends = [];

        validPieSlices.forEach(slice => {
           
            let normalizedAngle = slice.midAngle % (2 * Math.PI);
            if (normalizedAngle < 0) normalizedAngle += (2 * Math.PI);

           
            if (normalizedAngle > BOTTOM_ANGLE_START && normalizedAngle < BOTTOM_ANGLE_END) {
                slice.positionType = 'bottom';
                bottomLegends.push(slice);
            } else {
                sideLegends.push(slice);
            }
        });

       
        const BOTTOM_LEGEND_COLUMNS = Math.floor(canvas.width / (maxLegendItemWidth + 20));
        const bottomLegendRows = Math.ceil(bottomLegends.length / Math.max(1, BOTTOM_LEGEND_COLUMNS));
        const bottomLegendsHeight = bottomLegendRows * INFO_TEXT_LINE_HEIGHT;

       
       
        const canvasWidth = PIE_RADIUS * 2 + (maxLegendItemWidth + LABEL_OFFSET_FROM_PIE) * 2 + 50;

       
       
        const canvasHeight = PIE_TOP_MARGIN + PIE_RADIUS * 2 + INFO_TEXT_LINE_HEIGHT + bottomLegendsHeight + PIE_BOTTOM_MARGIN;

        canvas.id = `pieChartCanvas_${i}`;
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        piechartDiv.appendChild(singlePieDiv);
        void 0;

       
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

       
        const imgObject = document.getElementById("logo");
        if (imgObject) {
            const LOGO_WIDTH = 75;
            const LOGO_HEIGHT = 27;
            ctx.drawImage(imgObject, canvasWidth - LOGO_WIDTH - 10, 10, LOGO_WIDTH, LOGO_HEIGHT);
        } else {
            void 0;
        }

       
        ctx.fillStyle = "Black";
        ctx.font = '12px sans-serif';
        const filenameTxt = `FTC_${document.getElementById("filename")?.value || 'unknown'}_pieChart`;
        ctx.fillText(filenameTxt, 10, 25);

        ctx.textAlign = "center";
        ctx.font = '24px sans-serif';
        ctx.fillText(`Category: ${ftcCategoryName[i]}`, canvasWidth / 2, 40);

        const centerX = canvasWidth / 2;
        const centerY = PIE_TOP_MARGIN + PIE_RADIUS;

       
        let currentPieSliceAngle = -0.5 * Math.PI;
        validPieSlices.forEach(slice => {
            const startAngle = currentPieSliceAngle;
            const endAngle = currentPieSliceAngle + (2 * slice.arcScale * Math.PI);

            ctx.beginPath();
            ctx.strokeStyle = "white";
            ctx.lineWidth = 1.5;
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, PIE_RADIUS, startAngle, endAngle);
            ctx.closePath();
            ctx.stroke();

            ctx.fillStyle = slice.color;
            ctx.fill();
            currentPieSliceAngle = endAngle;
        });

       
       
        sideLegends.forEach(slice => {
            const angle = slice.midAngle;

           
            if (angle > -0.5 * Math.PI && angle < 0.5 * Math.PI) {
                slice.originalX = centerX + PIE_RADIUS + LABEL_OFFSET_FROM_PIE;
            } else {
                slice.originalX = centerX - PIE_RADIUS - LABEL_OFFSET_FROM_PIE - (INFO_BOX_SIZE + INFO_BOX_TEXT_MARGIN + slice.textWidth);
            }
            slice.finalX = slice.originalX;

           
            slice.originalY = centerY + (PIE_RADIUS + LABEL_OFFSET_FROM_PIE) * Math.sin(angle);
            slice.finalY = slice.originalY;
        });

       
        bottomLegends.forEach((slice, idx) => {
            const col = idx % Math.max(1, BOTTOM_LEGEND_COLUMNS);
            const row = Math.floor(idx / Math.max(1, BOTTOM_LEGEND_COLUMNS));

           
            const startX = centerX - (BOTTOM_LEGEND_COLUMNS * (maxLegendItemWidth + 20) / 2) + (maxLegendItemWidth + 20) / 2;
            slice.originalX = startX + col * (maxLegendItemWidth + 20) - (slice.textWidth / 2) - INFO_BOX_SIZE - INFO_BOX_TEXT_MARGIN;
            slice.finalX = slice.originalX;

           
            slice.originalY = PIE_TOP_MARGIN + PIE_RADIUS * 2 + INFO_TEXT_LINE_HEIGHT + (row * INFO_TEXT_LINE_HEIGHT) + INFO_TEXT_LINE_HEIGHT / 2;
            slice.finalY = slice.originalY;
        });

       
        const allLegends = [...sideLegends, ...bottomLegends];

       
        let hasOverlap = true;
        let iteration = 0;

        while (hasOverlap && iteration < LABEL_MAX_ITERATIONS) {
            hasOverlap = false;
           
            allLegends.sort((a, b) => a.finalY - b.finalY);

            for (let k = 0; k < allLegends.length; k++) {
                const currentSlice = allLegends[k];
                currentSlice.minY = currentSlice.finalY - INFO_TEXT_LINE_HEIGHT / 2;
                currentSlice.maxY = currentSlice.finalY + INFO_TEXT_LINE_HEIGHT / 2;

                for (let l = k + 1; l < allLegends.length; l++) {
                    const nextSlice = allLegends[l];
                    nextSlice.minY = nextSlice.finalY - INFO_TEXT_LINE_HEIGHT / 2;
                    nextSlice.maxY = nextSlice.finalY + INFO_TEXT_LINE_HEIGHT / 2;

                   
                    if (currentSlice.maxY > nextSlice.minY && currentSlice.minY < nextSlice.maxY) {
                       
                        const currentLeft = currentSlice.finalX;
                        const currentRight = currentSlice.finalX + INFO_BOX_SIZE + INFO_BOX_TEXT_MARGIN + currentSlice.textWidth;
                        const nextLeft = nextSlice.finalX;
                        const nextRight = nextSlice.finalX + INFO_BOX_SIZE + INFO_BOX_TEXT_MARGIN + nextSlice.textWidth;

                       
                        if (!(currentRight < nextLeft || nextRight < currentLeft)) {
                           
                            nextSlice.finalY = currentSlice.maxY + 2;
                            hasOverlap = true;
                        }
                    }
                }
            }
            iteration++;
        }

       
        allLegends.forEach(slice => {
            const boxX = slice.finalX;
            const boxY = slice.finalY - INFO_BOX_SIZE / 2;

            ctx.beginPath();
            ctx.rect(boxX, boxY, INFO_BOX_SIZE, INFO_BOX_SIZE);
            ctx.fillStyle = slice.color;
            ctx.fill();

            const textDrawX = boxX + INFO_BOX_SIZE + INFO_BOX_TEXT_MARGIN;
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.font = `${INFO_TEXT_FONT_SIZE}px sans-serif`;
            ctx.fillStyle = "black";
            ctx.fillText(slice.legendText, textDrawX, slice.finalY);
        });

       
        ctx.textAlign = "center";
        ctx.font = '20px sans-serif';
       
        const finalBottomY = allLegends.reduce((max, slice) => Math.max(max, slice.maxY), PIE_TOP_MARGIN + PIE_RADIUS * 2 + INFO_TEXT_LINE_HEIGHT);
        ctx.fillText(`Total duration: ${sec2time(totalCategoryTime)}`, canvasWidth / 2, finalBottomY + PIE_BOTTOM_MARGIN / 2);
        ctx.textAlign = "left";

        singlePieDiv.classList.remove("d-none");
    }

    piechartDiv.scrollIntoView({ behavior: 'smooth', block: 'end' });
}

function clearPieChart() {
    const piechartDiv = document.getElementById("divPieChart");
    while (piechartDiv.firstChild) {
        piechartDiv.removeChild(piechartDiv.lastChild);
    }
}


function generateStatisticsExcel() {
    getStatisticsExcelBlob().then(blob => {
        const filenameValue = typeof filename !== 'undefined' ? filename : (document.getElementById("filename")?.value || new Date().toLocaleDateString()).replace(/[^0-9A-Za-z\u4e00-\u9fa5-]/g, '_').replace(/\s/g, '');
        downloadBlob(blob, `FTC_${filenameValue}_Statistics.xlsx`);
    }).catch(error => {
        void 0;
        alert("Could not generate the statistics workbook.");
    });
}


function generateRecordExcel() {
    getRecordExcelBlob().then(blob => {
        const filenameValue = typeof filename !== 'undefined' ? filename : (document.getElementById("filename")?.value || new Date().toLocaleDateString()).replace(/[^0-9A-Za-z\u4e00-\u9fa5-]/g, '_').replace(/\s/g, '');
        downloadBlob(blob, `FTC_${filenameValue}_Records.xlsx`);
    }).catch(error => {
        void 0;
        alert("Could not generate the records workbook.");
    });
}

function download(content, fileName, mimeType) {
    var a = document.createElement('a');
    mimeType = mimeType || 'application/octet-stream';
    if (navigator.msSaveBlob) { // IE10
        navigator.msSaveBlob(new Blob(["\uFEFF" + content], {
            type: mimeType
        }), fileName);
    } else if (URL && 'download' in a) { //html5 A[download]
        a.href = URL.createObjectURL(new Blob(["\uFEFF" + content], {
            type: mimeType
        }));
        a.setAttribute('download', fileName);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    } else {
        location.href = 'data:application/octet-stream,' + encodeURIComponent(content); // only this mime type is supported
    }
}

/**
 * 確保數字在個位數時前面補零.
 * @param {number} num 要處理的數字.
 * @returns {string|number} 補零 followed by 的字串或原始數字.
 */
function leading0(num) {
   
   
    return String(num).padStart(2, '0');
}

/**
 * 將秒數轉換為 'MM:SS' 格式的時間字串.
 * @param {number} totalSeconds 總秒數.
 * @returns {string} 格式化 followed by 的時間字串.
 */
function sec2time(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

   
    return `${leading0(minutes)}:${leading0(seconds)}`;
}




function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}


function getCanvasBlob(canvasId, mimeType = 'image/png') {
    return new Promise((resolve, reject) => {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            reject(new Error(`Canvas with ID '${canvasId}' not found.`));
            return;
        }
        canvas.toBlob(blob => {
            if (blob) {
                resolve(blob);
            } else {
                reject(new Error(`Failed to get blob from canvas '${canvasId}'.`));
            }
        }, mimeType);
    });
}



async function getStatisticsExcelBlob() {
    const wb = XLSX.utils.book_new();

    if (!ftcInputName || ftcInputName.length === 0 || !ftcInputName[0] || ftcInputName[0].length === 0) {
        void 0;
        const ws = XLSX.utils.aoa_to_sheet([["No data available."]]);
        XLSX.utils.book_append_sheet(wb, ws, "No Data");
    } else {
        for (let i = 0; i < ftcInputName[0].length; i++) {
            let sheetName = `${ftcCategoryName[0]}-${ftcInputName[0][i]}`.replace(/[^0-9A-Za-z\u4e00-\u9fa5-]/g, '_').replace(/\s/g, '');
            if (sheetName.length > 31) {
                void 0;
                sheetName = sheetName.substring(0, 31);
                void 0;
            }
            const ws_data = [];
            ws_data.push([
                `${ftcCategoryName[0]}-${ftcInputName[0][i]}`,
                'Button combination',
                'Count',
                'Duration'
            ]);

            for (let j = 0; j < ftcInputName[1].length; j++) {
                for (let k = 0; k < ftcInputName[2].length; k++) {
                    const rowLabel = `${ftcInputName[0][i]}-${ftcInputName[1][j]}-${ftcInputName[2][k]}`;
                    const combinationLabel = `${ftcInputName[1][j]} + ${ftcInputName[2][k]}`;
                    const value1 = threeDArray[i] && threeDArray[i][j] && threeDArray[i][j][k] !== undefined ? threeDArray[i][j][k] : '';
                    const value2 = combinationTimes[i] && combinationTimes[i][j] && combinationTimes[i][j][k] !== undefined ? combinationTimes[i][j][k] : '';

                    ws_data.push([rowLabel, combinationLabel, value1, value2]);
                }
            }
            const ws = XLSX.utils.aoa_to_sheet(ws_data);
            XLSX.utils.book_append_sheet(wb, ws, sheetName);
        }
    }

    if (typeof XLSX === 'undefined') {
        throw new Error("Unable to generate the workbook because the XLSX script did not load.");
    }
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    return new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}



async function getRecordExcelBlob() {
    const wb = XLSX.utils.book_new();
    const ws_data = [];

   
    const headerRow = [];
    if (!ftcInputName || ftcInputName.length === 0) {
        void 0;
        headerRow.push("No header data available.");
    } else {
        for (let i = 0; i < ftcInputName.length; i++) {
            const categoryButtons = ftcInputName[i];
            if (categoryButtons) {
                for (let j = 0; j < categoryButtons.length; j++) {
                    const buttonName = categoryButtons[j];
                    headerRow.push(`START ${buttonName}`);
                    headerRow.push(`STOP ${buttonName}`);
                }
            }
        }
    }
    ws_data.push(headerRow);

   
    let maxRowsNeeded = 0;
    if (typeof allBtnStartEnd !== 'undefined' && allBtnStartEnd.length > 0) {
        for (let i = 0; i < allBtnStartEnd.length; i++) {
            if (allBtnStartEnd[i]) {
                for (let j = 0; j < allBtnStartEnd[i].length; j++) {
                    const records = allBtnStartEnd[i][j];
                    if (records && records.length > 0) {
                        const currentPairs = records.length / 2;
                        if (currentPairs > maxRowsNeeded) {
                            maxRowsNeeded = currentPairs;
                        }
                    }
                }
            }
        }
    }
    if (maxRowsNeeded === 0) {
        maxRowsNeeded = 1;
    }

   
    if (typeof allBtnStartEnd === 'undefined' || allBtnStartEnd.length === 0) {
        void 0;
    } else {
        for (let p_idx = 0; p_idx < maxRowsNeeded; p_idx++) {
            const currentRowData = [];
            for (let i = 0; i < ftcInputName.length; i++) {
                const categoryButtons = ftcInputName[i];
                if (categoryButtons) {
                    for (let j = 0; j < categoryButtons.length; j++) {
                        const buttonRecords = (allBtnStartEnd[i] && allBtnStartEnd[i][j]) ? allBtnStartEnd[i][j] : [];

                        const startK = p_idx * 2;
                        const endK = p_idx * 2 + 1;

                        if (buttonRecords.length > endK) {
                            currentRowData.push(buttonRecords[startK]);
                            currentRowData.push(buttonRecords[endK]);
                        } else {
                            currentRowData.push('');
                            currentRowData.push('');
                        }
                    }
                }
            }
            ws_data.push(currentRowData);
        }
    }

    const ws = XLSX.utils.aoa_to_sheet(ws_data);

    const colWidths = headerRow.map(header => ({
        wch: header.length + 2
    }));
    ws['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(wb, ws, 'Button start and end times');

    if (typeof XLSX === 'undefined') {
        throw new Error("Unable to generate the workbook because the XLSX script did not load.");
    }
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    return new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}


async function downloadTimeline() {
    let timelineCanvas = document.getElementById("canvas");
    if (!timelineCanvas) {
        showResult();
        timelineCanvas = document.getElementById("canvas");
    }

    try {
        const filenameValue = typeof filename !== 'undefined' ? filename : (document.getElementById("filename")?.value || new Date().toLocaleDateString()).replace(/[^0-9A-Za-z\u4e00-\u9fa5-]/g, '_').replace(/\s/g, '');
        const blob = await getCanvasBlob("canvas", "image/png");
        downloadBlob(blob, `FTC_${filenameValue}_Timeline.png`);
        void 0;
    } catch (error) {
        void 0;
        alert("Could not download the timeline image.");
    }
}


async function downloadPieChart() {
    if (typeof ftcCategoryName === 'undefined' || ftcCategoryName.length === 0) {
        alert("There is no pie chart to download.");
        return;
    }

    const pieChartCount = ftcCategoryName.length;
    const piechartDiv = document.getElementById("divPieChart");
    if (piechartDiv && piechartDiv.childElementCount === 0) {
        showResult();
    }

    for (let i = 0; i < pieChartCount; i++) {
        const canvasId = `pieChartCanvas_${i}`;
        const pieChartCanvas = document.getElementById(canvasId);

        if (!pieChartCanvas) {
            console.warn(`PieChart canvas (ID: '${canvasId}') not found. Skipping.`);
            continue;
        }

        try {
            const filenameValue = typeof filename !== 'undefined' ? filename : (document.getElementById("filename")?.value || new Date().toLocaleDateString()).replace(/[^0-9A-Za-z\u4e00-\u9fa5-]/g, '_').replace(/\s/g, '');
            const categoryName = ftcCategoryName[i].replace(/[^0-9A-Za-z\u4e00-\u9fa5-]/g, '_').replace(/\s/g, '');
            const blob = await getCanvasBlob(canvasId, "image/png");
            downloadBlob(blob, `FTC_${filenameValue}_${categoryName}_PieChart.png`);
            void 0;
        } catch (error) {
            void 0;
            alert("Could not download the pie chart.");
        }
    }
}


async function downloadZipFile() {
   
    if (typeof JSZip === 'undefined') {
        void 0;
        alert("The ZIP export requires JSZip. Check that its script loaded.");
        return;
    }

    const zip = new JSZip();
   
    const filenameValue = typeof filename !== 'undefined' ? filename : (document.getElementById("filename")?.value || new Date().toLocaleDateString()).replace(/[^0-9A-Za-z\u4e00-\u9fa5-]/g, '_').replace(/\s/g, '');
    const zipFilename = `FTC_${filenameValue}_AllFileZip.zip`;

   
    try {
        const statisticsBlob = await getStatisticsExcelBlob();
        zip.file(`FTC_${filenameValue}_Statistics.xlsx`, statisticsBlob);
        void 0;
    } catch (error) {
        void 0;
    }

   
    try {
        const recordBlob = await getRecordExcelBlob();
        zip.file(`FTC_${filenameValue}_Records.xlsx`, recordBlob);
        void 0;
    } catch (error) {
        void 0;
    }

   
    let timelineCanvas = document.getElementById("canvas");
    if (!timelineCanvas) {
        showResult();
        timelineCanvas = document.getElementById("canvas");
    }
    if (timelineCanvas) {
        try {
            const timelineBlob = await getCanvasBlob("canvas", "image/png");
            zip.file(`FTC_${filenameValue}_Timeline.png`, timelineBlob);
            void 0;
        } catch (error) {
            void 0;
        }
    } else {
        void 0;
    }

   
    if (typeof ftcCategoryName !== 'undefined' && ftcCategoryName.length > 0) {
        const pieChartCount = ftcCategoryName.length;
        for (let i = 0; i < pieChartCount; i++) {
            const canvasId = `pieChartCanvas_${i}`;
            const pieChartCanvas = document.getElementById(canvasId);
            if (pieChartCanvas) {
                try {
                    const pieChartBlob = await getCanvasBlob(canvasId, "image/png");
                    const categoryName = ftcCategoryName[i].replace(/[^0-9A-Za-z\u4e00-\u9fa5-]/g, '_').replace(/\s/g, '');
                    zip.file(`FTC_${filenameValue}_${categoryName}_PieChart.png`, pieChartBlob);
                    void 0;
                } catch (error) {
                    void 0;
                }
            } else {
                void 0;
            }
        }
    } else {
        void 0;
    }

   
    zip.generateAsync({ type: "blob" })
        .then(function (content) {
           
            if (typeof saveAs === 'function') {
                saveAs(content, zipFilename);
                void 0;
            } else {
                void 0;
                alert("The ZIP download requires FileSaver.js.");
            }
        })
        .catch(function (error) {
            void 0;
            alert("Unable to create or download the ZIP file.");
        });
}