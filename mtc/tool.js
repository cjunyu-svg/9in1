const obsPreferences = ObservationRecovery.preferences("MTC");

var data = [];
var vardata = [];
var tmp;
var ticks = 0;
var masterRunning = false;
var masterEnd = false;
var subTime = [];
var startTime;
var getTime = false;
var itemNum = 0;
var module = 0;
var isMobile = isMobile();
var counts = {};
var lastNumber = null;
var group_1 = null;
var group_2 = null;
let getZipButton;   
let sequenceResult = [];
// Saving data as csv-file, default filename is current date 
var filename;

let matrix = [];
document.getElementById("filename").value = new Date().toLocaleDateString();


document.addEventListener('DOMContentLoaded', function () {
    getZipButton = document.getElementById('getAllFileZip');
    if (!getZipButton) {
        void 0;
    }
    if (getZipButton) {
        getZipButton.addEventListener('click', downloadZipFile);
    }
});
function isMobile() {
    try {
        document.createEvent("TouchEvent"); return true;
    } catch (e) {
        return false;
    }
}
var btninptDiv = document.getElementById("divButtons");
var groupColor = ["btn-outline-primary", "btn-outline-success", "btn-outline-danger"]

const MODULES = [
    ["1. Accepts student feelings", "2. Praises or encourages", "3. Accepts or uses student ideas", "4. Asks questions", "5. Lectures", "6. Gives directions", "7. Criticizes or justifies authority", "8. Student talk (response)", "9. Student talk (initiation)", "0. Silence or confusion"],//FIAS
    ["1. Teacher-initiated instruction", "2. Teacher-responsive instruction", "3. Student-initiated learning", "4. Student-responsive learning", "5. Silence", "6. Noise", "7. Other"],//TPI
    [["1. Teacher speaks language A", "2. Teacher speaks language B", "3. Nonverbal instruction", "4. Teacher non-instructional activity"], ["5. Student speaks language A", "6. Student speaks language B", "7. Nonverbal learning", "8. Student non-learning activity"], ["9. Other"]],//LUBT
    [["1. Teacher-guided lecture", "2. Teacher-guided questioning", "3. Teacher-guided feedback or review", "4. Teacher non-instructional activity"], ["5. Within-group learning", "6. Between-group learning", "7. Independent student learning", "8. Student non-learning activity"], ["9. Other"]]//FLSRL
];
var moduleName = ["FIAS", "TPI", "LUBT", "FLSRL"];
var moduleNameCHT = ["Flanders Interaction Analysis", "Teacher–student Interaction", "Language Use in Bilingual Teaching", "Four Modes of Self-Regulated Learning"];

// Original timer by Leon Williams @
// https://stackoverflow.com/questions/29971898/how-to-create-an-accurate-timer-in-javascript
/**
 * Self-adjusting interval to account for drifting
 * 
 * @param {function} workFunc  Callback containing the work to be done
 *                             for each interval
 * @param {int}      interval  Interval speed (in milliseconds) - This 
 * @param {function} errorFunc (Optional) Callback to run if the drift
 *                             exceeds interval
 */
function AdjustingInterval(workFunc, interval, errorFunc) {
    var that = this;
    var expected, timeout;
    this.interval = interval;

    this.start = function () {
        expected = Date.now() + this.interval;
        timeout = setTimeout(step, this.interval);
    }

    this.stop = function () {
        clearTimeout(timeout);
    }

    this.clear = function () {

    }

    function step() {
        var drift = Date.now() - expected;
        if (drift > that.interval) {
            // You could have some default stuff here too...
            if (errorFunc) errorFunc();
        }
        workFunc();
        expected += that.interval;
        timeout = setTimeout(step, Math.max(0, that.interval - drift));
    }
}

// Define the work to be done
var doWork = function () {
    ++ticks;
    //console.log(ticks); // time goes up
    var minutes = Math.floor(ticks / 60);
    var seconds = ticks - (60 * minutes);
    if (seconds.toString().length < 2) { seconds = '0' + seconds.toString() }
    if (minutes.toString().length < 2) { minutes = '0' + minutes.toString() }
    document.getElementById("MasterTime").innerHTML = minutes + ':' + seconds;
};

// Define what to do if something goes wrong
var doError = function () {
    console.warn('The drift exceeded the interval.');
};

// (The third argument is optional)
var ticker = new AdjustingInterval(doWork, 1000, doError);


//control btn generation
function btnGen() {
    module = parseInt(document.getElementById("module").value);
    if (module !== 1) {
        if ($(".dropdown-item[onclick='getFreqData()']").hasClass("d-none")) {
            $(".dropdown-item[onclick='getFreqData()']").removeClass("d-none");
        }
    } else {
        if (!$(".dropdown-item[onclick='getFreqData()']").hasClass("d-none")) {
            $(".dropdown-item[onclick='getFreqData()']").addClass("d-none");
        }
    }
    clearButtonDiv(); // clear current buttons before creating new buttons
    if (module <= 1) {//module:FIAS,TPI
        itemNum = MODULES[module].length;
        for (var i = 0; i < itemNum; i++)
            addButton(MODULES[module][i], 0, i);
    } else {//module:CLIL,DL
        itemNum = 0;
        for (var i = 0; i < MODULES[module].length; i++) {//i:group
            for (var j = 0; j < MODULES[module][i].length; j++)
                addButton(MODULES[module][i][j], i, itemNum++);
        }
    }
}
// Add button
function addButton(btnName, gupName, btnNum) {
    var inpt = document.createElement("input");
    var lbl = document.createElement("label");
    var id = btnNum;

    inpt.type = "radio";
    inpt.className = "btn-check";
    inpt.name = gupName;
    inpt.id = id;
    inpt.value = btnNum;
    inpt.autocomplete = "off";

    lbl.className = "btn btn-lg fs-3 py-xl-4 py-md-3 py-2 " + groupColor[gupName] + " col-10 col-sm-10 col-md-5 d-flex align-items-center justify-content-center disabled" + (isMobile ? " mobile-device" : "");
    lbl.setAttribute("for", id);
    lbl.addEventListener("click", timeStamp, false);

    lbl.innerHTML = btnName;
    btninptDiv.appendChild(inpt);
    btninptDiv.appendChild(lbl);
}
//btn action
var preIdx = [-1, -1, -1];
function timeStamp(event) {
    var idx = event.target.htmlFor;
    var group = document.getElementById(idx).name;
    var check = document.getElementById(idx).checked;
    if (check) {
        $("#" + idx).prop("checked", false);
        event.preventDefault();
        data[idx * 2 + 1].push(ticks);
        subTime[idx] += ticks - data[idx * 2][data[idx * 2].length - 1];
        preIdx[group] = -1;
    } else {
        if (preIdx[group] >= 0) {
            data[preIdx[group] * 2 + 1].push(ticks);
            subTime[preIdx[group]] += ticks - data[preIdx[group] * 2][data[preIdx[group] * 2].length - 1];
            preIdx[group] = -1;
        }
        data[idx * 2].push(ticks);
        preIdx[group] = idx;
    }
    if (module === 0) {
        const currentNum = idx;
        if (lastNumber === '3' || lastNumber === '7' || lastNumber === '8') {
            const key = `${lastNumber}-${currentNum}`;
            if (counts[key] !== undefined) {
                counts[key]++;
            }
        }
        lastNumber = currentNum;
    } else if (module === 2) {
        const currentNum = idx;
        if (check) {
            return;
        }
        if (currentNum <= 3) {
            if ($("input[name='1']:checked").length > 0) {
                lastNumber = parseInt($("input[name='1']:checked")[0].value, 10);
            } else {
                return;
            }
        } else if (3 < currentNum <= 7) {
            if ($("input[name='0']:checked").length > 0) {
                lastNumber = parseInt($("input[name='0']:checked")[0].value, 10);
            } else {
                return;
            }
        } else {
            return;
        }
        const key = `${lastNumber}-${currentNum}`;
        if (counts[key] !== undefined) {
            counts[key]++;
        }
    } else if (module === 3) {
        const currentNum = idx;
        if (currentNum === 8) {
            return;
        } else if (currentNum <= 3) {
            if (group_1 === currentNum) {
                group_1 = null;
            } else {
                group_1 = currentNum;
            }
        } else if (3 < currentNum <= 7) {
            if (group_2 === currentNum) {
                group_2 = null;
            } else {
                group_2 = currentNum;
            }
        }
        if (group_1 !== null && group_2 !== null) {
            var key_1 = `${group_1}+${group_2}`;
            var key_2 = `${group_2}+${group_1}`;
            if (counts[key_1] !== undefined) {
                counts[key_1]++;
            } else if (counts[key_2] !== undefined) {
                counts[key_2]++;
            }
        }
    }
}
//main flow control
function flowStartPause() {
    if (masterRunning) {
        flowPause();
    } else {
        if (!getTime) {
            flowStart();
        };
        flowResume();
    }
}
function flowStopReset() {
    if (masterEnd) {
        if (confirm('Clear the current observation records?')) flowReset();
    } else {
        flowStop();
    }
}
function flowStart() {
    //data prepare
    var time = new Date();
    var h = time.getHours() < 10 ? "0" + time.getHours() : time.getHours();
    var m = time.getMinutes() < 10 ? "0" + time.getMinutes() : time.getMinutes();
    startTime = h + ":" + m;
    getTime = true;

    switch (module.toString()) {
        case '0': //FIAS
            counts = {
                '7-0': 0, '7-1': 0, '7-2': 0, '7-3': 0, '7-4': 0, '7-5': 0, '7-6': 0, '7-9': 0, '8-0': 0, '8-1': 0, '8-2': 0, '8-3': 0, '8-4': 0, '8-5': 0, '8-6': 0, '8-9': 0, '3-4': 0, '3-7': 0, '3-9': 0
            };
            break;
        case '2': //LUBT
            counts = {
                '0-4': 0, '0-5': 0, '0-6': 0, '0-7': 0, '1-4': 0, '1-5': 0, '1-6': 0, '1-7': 0, '4-0': 0, '4-1': 0, '4-2': 0, '4-3': 0, '5-0': 0, '5-1': 0, '5-2': 0, '5-3': 0
            };
            break;
        case '3': //FLSRL
            counts = {
                '0+4': 0, '0+5': 0, '0+6': 0, '0+7': 0, '1+4': 0, '1+5': 0, '1+6': 0, '1+7': 0, '2+4': 0, '2+5': 0, '2+6': 0, '2+7': 0, '3+4': 0, '3+5': 0, '3+6': 0, '3+7': 0
            };
            break;
    }

    if (module <= 1) {//module:FIAS,TPI
        for (var i = 0; i < MODULES[module].length; i++) {
            data.push(['start ' + MODULES[module][i]]);
            data.push(['stop ' + MODULES[module][i]]);
            subTime.push(0);
        }
    } else {//module:CLIL,DL
        for (var i = 0; i < MODULES[module].length; i++) {//i:group
            for (var j = 0; j < MODULES[module][i].length; j++) {
                data.push(['start ' + MODULES[module][i][j]]);
                data.push(['stop ' + MODULES[module][i][j]]);
                subTime.push(0);
            }
        }
    }

    //flow control
    //UI states
    var btnSR = document.getElementById("flowStpRst");
    let moduleInfoDiv = document.getElementById("moduleInfo");
    moduleInfoDiv.classList.remove('d-none');
    let moduleFullName = ["Flanders Interaction Analysis(FIAS)", "Teacher–student Interaction(TPI)", "Language Use in Bilingual Teaching (LUBT)", "Four Modes of Self-Regulated Learning(FLSRL)"];
    moduleInfoDiv.querySelector('#moduleName').textContent = moduleFullName[module];
    btnSR.classList.remove("btn-danger", "disabled");
    btnSR.classList.add("btn-warning");
    btnSR.innerHTML = "Stop";
    $("#setting").addClass('d-none');
}
function flowPause() {
    //data process
    for (var i = 0; i < preIdx.length; i++) {
        if (preIdx[i] >= 0) {
            data[preIdx[i] * 2 + 1].push(ticks);
            $("#" + preIdx[i]).prop("checked", false);
            subTime[preIdx[i]] += ticks - data[preIdx[i] * 2][data[preIdx[i] * 2].length - 1];
            preIdx[i] = -1;
        }
    }
    //flow control
    ticker.stop();
    masterRunning = false;

    //UI states
    var btnSP = document.getElementById("flowStrPas");
    btnSP.classList.replace("btn-success", "btn-primary");
    btnSP.innerHTML = "Resume";
    $("#divButtons label").addClass("disabled");
}
function flowResume() {
    //data process
    //flow control
    ticker.start();
    masterRunning = true;

    //UI states
    var btnSP = document.getElementById("flowStrPas");
    btnSP.classList.replace("btn-primary", "btn-success");
    btnSP.innerHTML = "Pause";
    $("#divButtons label").removeClass("disabled");
}
function flowStop() {
    //data process
    for (var i = 0; i < preIdx.length; i++) {
        if (preIdx[i] >= 0) {
            data[preIdx[i] * 2 + 1].push(ticks);
            $("#" + preIdx[i]).prop("checked", false);
            subTime[preIdx[i]] += ticks - data[preIdx[i] * 2][data[preIdx[i] * 2].length - 1];
            preIdx[i] = -1;
        }
    }

    //flow control
    ticker.stop();
    masterRunning = false;
    masterEnd = true;

    //UI states
    var btnSP = document.getElementById("flowStrPas");
    var btnSR = document.getElementById("flowStpRst");
    btnSP.classList.add("disabled");

    btnSR.classList.remove("btn-warning");
    btnSR.classList.add("btn-danger");
    btnSR.innerHTML = "Reset";

    if (!$("#divButtons label").hasClass("disabled")) {
        $("#divButtons label").addClass("disabled");
    }
    $("#divOperate button").removeClass("disabled");

    filename = sanitizeName(document.getElementById("filename")?.value || new Date().toLocaleDateString(), 200);
    if (module >= 2) {//LUBT, FLSRL
        $("#btnSequenceLog").addClass("d-none");
        $("#btnMatrixImg").addClass("d-none");
        $("#btnMatrixXLSX").addClass("d-none");
    }/*  else if (filename == "test") {// --- test example ---
        if (module == 0) {
            sequenceResult = [4, 9, 5, 8, 5, 2, 9, 0, 7, 5, 7, 8, 0, 2, 9, 9, 9, 8, 7, 5, 3, 3, 0, 2, 2, 3, 7, 6, 2, 3, 0, 4, 3, 7, 5, 8, 5, 6, 6, 6, 6, 2, 4, 8, 6, 8, 4, 4, 9, 3, 2, 1, 7, 0, 1, 8, 9, 1, 2, 2, 0, 0, 5, 1, 8, 1, 5, 2, 6, 4, 5, 7, 4, 6, 7, 0, 6, 9, 8, 8, 4, 7, 7, 8, 1, 2, 2, 0, 8, 1, 7, 1, 8, 0, 9, 8, 9, 0, 3, 9, 4, 0, 0, 8, 9, 3, 3, 0, 0, 0, 3, 2, 0, 9, 1, 6, 0, 9, 7, 2, 9, 5, 6, 3, 1, 1, 7, 1, 2, 4, 9, 0, 3, 9, 4, 7, 4, 0, 5, 7, 9, 2, 3, 7, 2, 1, 7, 9, 9, 8, 1, 9, 1, 4, 2, 1, 0, 6, 8, 1, 0, 9, 8, 7, 3, 1, 5, 9, 3, 9, 5, 6, 1, 0, 5, 1, 8, 6, 7, 5, 0, 7, 6, 9, 4, 6, 1, 6, 4, 2, 9, 4, 3, 2, 1, 5, 9, 8, 8, 9, 1, 4, 4, 3, 6, 4, 0, 8, 6, 9, 2, 6, 8, 0, 9, 7, 5, 9, 5, 2, 4, 8, 3, 6, 6, 8, 6, 1, 3, 7, 7, 9, 1, 5, 8, 6, 5, 3, 5, 5, 9, 4, 8, 3, 7, 0, 2, 9, 7, 4, 9, 0, 8, 2, 9, 0, 4, 7, 4, 3, 6, 3, 6, 0, 6, 3, 7, 4, 5, 4, 8, 0, 8, 1, 0, 6, 7, 4, 4, 0, 2, 6, 7, 6, 7, 8, 2, 9, 5, 0, 6, 2, 7, 3, 0, 6, 8, 2, 4, 9, 3, 7, 1, 7, 5, 3, 9, 9, 7, 1, 3, 7, 6, 8, 8, 6, 1, 0, 1, 9, 8, 9, 0, 5, 0, 0, 4, 1, 9, 4, 5, 6, 2, 1, 5, 7, 5, 1, 4, 7, 8, 1, 8, 8, 3, 8, 7, 6, 8, 6, 3, 2, 3, 7, 5, 6, 9, 4, 9, 0, 5, 9, 0, 7, 9, 5, 5, 9, 6, 1, 8, 8, 9, 8, 6, 1, 7, 2, 2, 7, 4, 6, 5, 4, 3, 5, 6, 9, 5, 9, 4, 7, 0, 7, 4, 3, 3, 4, 2, 9, 4, 5, 9, 4, 4, 1, 6, 0, 5, 9, 2, 4, 5, 8, 3, 3, 1, 9, 0, 4, 2, 5, 2, 2, 3, 4, 5, 1, 3, 3, 0, 2, 8, 6, 0, 1, 7, 9, 1, 8, 7, 3, 0, 0, 6, 6, 1, 5, 5, 6, 7, 4, 8, 8, 0, 9, 3, 9, 6, 3, 8, 3, 7, 6, 5, 0, 3, 5, 3, 2, 8, 6, 5, 9, 6, 7, 7, 9, 5, 0, 8, 0, 7, 5, 1, 1, 6, 0, 7, 4, 2, 1, 9, 7, 4, 3, 1, 9, 6, 9, 2, 0, 6, 2, 3, 6, 3, 0, 6, 9, 1, 8, 2, 4, 2, 7, 0, 0, 2, 5, 9, 9, 8, 3, 8, 0, 0, 2, 5, 6, 4, 6, 2, 2, 1, 6, 1, 7, 6, 4, 9, 6, 4, 7, 3, 6, 7, 5, 7, 4, 2, 5, 8, 2, 4, 9, 1, 2, 2, 9, 9, 4, 5, 1, 9, 1, 8, 7, 4, 2, 6, 7, 0, 3, 3, 7, 7, 4, 4, 9, 6, 0, 7, 2, 5, 0, 7, 6, 2, 4, 7, 7, 9, 7, 2, 3, 8, 5, 9, 5, 1, 9, 7, 3, 8, 0, 6, 4, 1, 9, 9, 1, 8, 0, 6, 7, 2, 0, 7, 6, 5, 1, 2, 7, 3, 1, 4, 2, 1, 4, 3, 8, 7, 1, 2, 0, 4, 2, 7, 5, 6, 8, 1, 2, 2, 4, 0, 9, 1, 9, 9, 9, 2, 9, 1, 2, 3, 3, 4, 0, 8, 4, 0, 2, 2, 9, 4, 4, 1, 4, 6, 1, 0, 5, 7, 3, 1, 0, 6, 4, 8, 9, 2, 2, 2, 1, 8, 7, 8, 5, 6, 7, 2, 6, 2, 5, 7, 5, 0, 0, 5, 1, 6, 7, 7, 5, 1, 7, 5, 9, 2, 6, 9, 8, 4, 9, 4, 5, 0, 7, 6, 1, 7, 4, 8, 1, 5, 0, 7, 5, 6, 2, 7, 6, 1, 4, 8, 1, 7, 3, 7, 7, 5, 4, 7, 5, 3, 7, 4, 2, 4, 0, 9, 3, 9, 8, 9, 8, 4, 0, 8, 8, 3, 0, 9, 8, 3, 1, 9, 3, 5, 7, 2, 8, 5, 5, 6, 8, 9, 9, 6, 5, 8, 3, 5, 0, 5, 3, 9, 3, 0, 4, 0, 8, 4, 7, 4, 4, 4, 3, 3, 1, 3, 9, 0, 0, 4, 7, 5, 4, 9, 3, 8, 9, 0, 6, 6, 7, 8, 1, 1, 3, 1, 3, 8, 6, 8, 6, 5, 0, 5, 9, 1, 9, 4, 7, 9, 7, 8, 7, 7, 0, 6, 4, 8, 1, 3, 7, 2, 6, 9, 5, 9, 8, 2, 5, 5, 2, 0, 4, 0, 3, 8, 0, 5, 3, 7, 4, 0, 3, 8, 8, 4, 1, 7, 6, 8, 3, 3, 9, 1, 5, 6, 5, 9, 0, 1, 9, 4, 3, 4, 9, 6, 3, 5, 9, 1, 4, 7, 1, 0, 2, 0, 5, 9, 4, 9, 9, 0, 6, 7, 0, 2, 0, 4, 9, 4, 3, 8, 6, 8, 9, 5, 1, 9, 8, 9, 1, 1, 3, 6, 1, 9, 1, 8, 5, 0, 2, 0, 6, 3, 6, 3, 4, 1, 6, 5, 4, 3, 2, 3, 6, 3, 8, 3, 7, 5, 7, 7, 7, 5, 1, 4, 3, 7, 7, 4, 6, 0, 3, 8, 5, 2, 0, 0, 9, 2, 5, 1, 6, 1, 5, 6, 3, 1, 8, 9, 1, 3, 7, 3, 8, 6, 6, 4, 1, 0, 3, 9, 5, 4, 7, 4, 2, 6, 7, 7, 3, 5, 2, 3, 5, 2, 0, 9, 9, 1, 1, 7, 8, 9, 9, 1, 7, 6, 8, 2, 0, 8, 6, 1, 1, 2, 4, 1, 6, 1, 7, 9, 0, 3, 9, 3, 4, 3, 6, 6, 5, 8, 7, 9, 2, 9, 2, 7, 9, 1, 1, 8, 8, 7, 6, 6, 0, 8, 2, 1, 9, 3, 8, 3, 1, 5, 5, 4, 8, 3, 5, 4, 8, 1, 0, 8, 6, 5, 7, 5, 5, 5, 9, 3, 7, 5, 5, 5, 8, 8, 0, 1, 5, 5, 8, 7, 9, 7, 1, 8, 4, 3, 3, 0, 7, 7, 5, 1, 4, 1, 8, 5, 4, 4, 3, 2, 7, 5, 5, 9, 5, 9, 6, 5, 4, 2, 1, 3, 6, 1, 1, 5, 8, 0, 6, 0, 6, 3, 5, 8, 2, 8, 9, 0, 8, 6, 8, 7, 9, 7, 4, 5, 3, 7, 1, 7, 8, 6, 3, 9, 3, 4, 3, 3, 6, 9, 9, 3, 3, 4, 5, 5, 2, 4, 9, 0, 0, 8, 8, 8, 9, 7, 2, 7, 3, 2, 0, 2, 2, 3, 8, 8, 1, 5, 8, 0, 4, 4, 8, 2, 1, 4, 9, 5, 5, 3, 5, 8, 8, 0, 7, 6, 5, 3, 8, 2, 1, 3, 5, 0, 8, 3, 2, 5, 1, 5, 0, 9, 1, 7, 6, 3, 2, 1, 1, 9, 7, 8, 5, 2, 9, 9, 1, 4, 9, 3, 2, 9, 5, 5, 0, 0, 5, 7, 1, 2, 4, 7, 3, 3, 6, 0, 8, 0, 8, 2, 1, 6, 2, 1, 0, 7, 1, 9, 1, 1, 7, 8, 9, 1, 0, 3, 0, 7, 2, 8, 9, 7, 8, 0, 0, 5, 9, 3, 3, 7, 7, 2, 5, 0, 0, 6, 7, 5, 4, 7, 0, 7, 1, 1, 2, 5, 0, 2, 7, 5, 7, 0, 4, 6, 3, 5, 7, 0, 9, 9, 7, 3, 3, 5, 6, 3, 4, 3, 4, 5, 1, 0, 5, 9, 4, 7, 5, 3, 7, 2, 6, 4, 6, 2, 7, 9, 4, 4, 0, 8, 2, 4, 3, 2, 0, 6, 6, 4, 7, 0, 7, 1, 6, 4, 6, 5, 7, 7, 2, 9, 7, 8, 2, 5, 9, 5, 8, 3, 2, 2, 3, 2, 3, 3, 4, 8, 8, 8, 5, 4, 1, 1, 4, 7, 1, 9, 1, 4, 3, 4, 8, 6, 8, 3, 8, 3, 5, 1, 9, 4, 8, 0, 7, 5, 7, 3, 0, 2, 8, 4, 0, 5, 9, 4, 0, 4, 0, 1, 5, 2, 0, 9, 8, 6, 3, 4, 0, 3, 0, 3, 7, 9, 0, 0, 2, 3, 4, 9, 8, 4, 0, 2, 2, 1, 2, 7, 4, 3, 1, 4, 6, 0, 6, 6, 6, 1, 0, 4, 4, 1, 5, 2, 1, 8, 6, 6, 9, 0, 7, 0, 2, 2, 3, 1, 5, 2, 9, 0, 6, 1, 1, 4, 0, 6, 6, 0, 4, 4, 2, 8, 4, 4, 7, 9, 3, 1, 4, 4, 1, 3, 0, 4, 6, 9, 7, 8, 0, 9, 6, 3, 3, 0, 6, 4, 4, 1, 0, 6, 5, 1, 3, 3, 8, 8, 5, 5, 8, 1, 7, 5, 6, 1, 1, 1, 4, 0, 4, 8, 1, 9, 2, 9, 9, 4, 4, 3, 3, 5, 4, 9, 2, 0, 9, 1, 1, 5, 8, 8, 7, 9, 0, 4, 4, 6, 7, 6, 6, 1, 4, 7, 3, 6, 6, 4, 6, 7, 3, 6, 9, 8, 1, 7, 2, 4, 1, 8, 4, 9, 7, 8, 6, 5, 1, 3, 6, 3, 5, 9, 8, 3, 6, 9, 0, 6, 1, 0, 3, 2, 3, 9, 5, 0, 8, 3, 4, 2, 4, 4, 0, 1, 5, 6, 3, 9, 3, 2, 7, 6, 3, 2, 2, 4, 1, 9, 3, 3, 8, 1, 5, 7, 3, 3, 6, 5, 1, 7, 3, 6, 0, 5, 4, 2, 9, 0, 0, 5, 0, 9, 7, 5, 1, 9, 5, 0, 6, 7, 9, 6, 5, 9, 9, 8, 0, 2, 8, 1, 9, 4, 4, 3, 6, 4, 9, 0, 2, 6, 0, 9, 2, 2, 9, 9, 1, 8, 0, 1, 7, 3, 4, 7, 4, 1, 6, 7, 4, 7, 9, 8, 3, 1, 7, 8, 0, 9, 2, 5, 7, 7, 0, 7, 7, 4, 1, 0, 5, 0, 5, 6, 0, 2, 3, 4, 3, 6, 1, 2, 5, 4, 8, 8, 6, 2, 0, 6, 3, 9, 6, 4, 0, 0, 0, 4, 1, 2, 0, 1, 7, 9, 4, 7, 9, 5, 0, 9, 3, 4, 2, 4, 2, 6, 0, 3, 3, 9, 8, 4, 2, 3, 3, 8, 6, 4, 8, 6, 5, 8, 4, 1, 3, 2, 2, 7, 0, 0, 4, 8, 3, 6, 3, 5, 1, 7, 5, 0, 0, 9, 4, 0, 0, 0, 6, 9, 6, 7, 1, 7, 4, 7, 5, 0, 5, 5, 4, 8, 7, 7, 2, 6, 2, 0, 2, 5, 1, 2, 4, 0, 9, 4, 6, 3, 4, 5, 9, 9, 9, 9, 4, 5, 2, 3, 6, 6, 1, 9, 2, 4, 9, 4, 4, 3, 6, 8, 4, 2, 2, 5, 5, 1, 0, 3, 5, 0, 8, 6, 6, 1, 5, 1, 6, 3, 8, 4, 8, 9, 6, 2, 1, 8, 1, 7, 4, 6, 9, 4, 6, 8, 8, 2, 3, 4, 2, 5, 5, 7, 1, 8, 5, 7, 3, 2, 5, 9, 1, 0, 8, 9, 6, 4, 9, 6, 7, 2, 5, 0, 6, 5, 9, 9, 6, 7, 1, 6, 2, 2, 1, 4, 0, 1, 2, 7, 4, 1, 0, 8, 5, 6, 8, 2, 3, 3, 8, 8, 7, 8, 8, 0, 3, 1, 7, 7, 1, 6, 8, 3, 5, 8, 3, 7, 3, 0, 6, 7, 8, 9, 7, 6, 0, 5, 5, 8, 8, 9, 0, 3, 3, 6, 4, 3, 1, 0, 7, 2, 0, 3, 8, 0, 3, 0, 7, 4, 1, 1, 6, 5, 1, 2, 0, 6, 7, 5, 5, 4, 8, 2, 6, 0, 8, 6, 3, 7, 9, 1, 7, 9, 4, 6, 9, 8, 2, 6, 4, 9, 5, 3, 5, 1, 8, 9, 5, 2, 8, 5, 7, 7, 2, 4, 3, 5, 3, 1, 1, 7, 9, 8, 9, 8, 4, 7, 8, 8, 9, 5, 2, 7, 7, 8, 1, 1, 6, 0, 5, 1, 8, 9, 0, 3, 7, 9, 5, 7, 2, 9, 3, 9, 2, 1, 6, 0, 3, 6, 0, 2, 1, 9, 9, 3, 9, 0, 4, 8, 6, 4, 8, 8, 1, 0, 2, 9, 9, 9, 4, 1, 5, 4, 3, 3, 3, 3, 5, 2, 2, 2, 9, 4, 3, 2, 6, 9, 1, 2, 2, 0, 6, 5, 7, 3, 6, 3, 8, 6, 9, 4, 9, 2, 6, 9, 5, 7, 9, 1, 5, 0, 6, 8, 4, 8, 0, 8, 4, 4, 4, 7, 8, 1, 0, 7, 9, 0, 9, 6, 4, 3, 6, 9, 2, 4, 9, 4, 1, 9, 7, 9, 5, 7, 2, 3, 9, 9, 7, 9, 4, 8, 1, 8, 5, 2, 2, 7, 1, 8, 2, 4, 7, 7, 2, 8, 8, 8, 9, 7, 9, 7, 1, 6, 8, 8, 5, 8, 3, 9, 0, 0, 0, 0, 0, 9, 8, 9, 0, 4, 4, 5, 2, 5, 1, 3, 3, 4, 9, 8, 7, 0, 0, 5, 6, 8, 4, 3, 0, 1, 4, 3, 3, 8, 8, 3, 5, 8, 1, 5, 6, 7, 0, 9, 5, 5, 0, 0, 9, 5, 2, 7, 1, 3, 2, 6, 1, 1, 5, 9, 7, 6, 3, 8, 5, 2, 8, 9, 5, 1, 6, 1, 7, 7, 9, 7, 8, 0, 9, 0, 7, 0, 9, 8, 0, 1, 2, 1, 9, 9, 1, 5, 2, 8, 7, 8, 8, 2, 4, 9, 6, 4, 8, 1, 6, 5, 1, 0, 9, 1, 9, 5, 2, 6, 1, 8, 7, 9, 3, 4, 2, 5, 6, 1, 6, 1, 8, 4, 5, 6, 0, 2, 5, 9, 4, 1, 2, 3, 6, 6, 7, 7, 0, 9, 9, 6, 6, 6, 1, 2, 2, 3, 7, 7, 2, 6, 2];
            console.log("test FIAS");
        }
        else if (module == 1) {
            sequenceResult = [2, 1, 6, 5, 5, 6, 7, 7, 4, 6, 7, 5, 1, 1, 5, 3, 5, 2, 4, 7, 2, 6, 2, 4, 5, 5, 1, 2, 4, 3, 5, 4, 1, 1, 7, 4, 2, 5, 5, 4, 7, 3, 2, 3, 4, 4, 3, 7, 5, 7, 1, 3, 5, 5, 4, 7, 4, 3, 2, 4, 5, 2, 7, 7, 6, 2, 4, 6, 1, 4, 7, 4, 1, 1, 3, 4, 5, 2, 7, 3, 2, 2, 7, 1, 5, 7, 1, 7, 1, 6, 1, 7, 4, 2, 1, 4, 5, 7, 7, 6, 4, 2, 1, 5, 1, 3, 6, 2, 3, 5, 2, 7, 6, 6, 6, 7, 7, 7, 4, 2, 5, 5, 7, 3, 1, 2, 5, 5, 4, 5, 5, 3, 4, 2, 5, 6, 5, 7, 1, 3, 1, 3, 4, 7, 5, 1, 3, 3, 5, 4, 3, 4, 6, 4, 6, 6, 6, 4, 7, 5, 5, 3, 4, 2, 6, 5, 2, 4, 6, 5, 5, 5, 3, 6, 1, 7, 4, 6, 7, 1, 6, 6, 5, 7, 1, 3, 5, 7, 3, 5, 1, 4, 3, 7, 2, 3, 1, 5, 1, 4, 3, 4, 4, 5, 4, 2, 2, 7, 3, 7, 1, 6, 5, 7, 1, 6, 6, 2, 7, 6, 2, 5, 2, 4, 1, 3, 2, 3, 6, 4, 3, 1, 3, 3, 1, 7, 7, 1, 6, 2, 7, 4, 3, 5, 2, 1, 2, 5, 3, 3, 6, 1, 1, 1, 2, 1, 5, 1, 3, 7, 3, 5, 1, 1, 1, 4, 3, 5, 4, 1, 2, 6, 7, 2, 7, 2, 3, 1, 4, 6, 4, 3, 7, 6, 4, 2, 3, 6, 5, 6, 6, 4, 3, 3, 7, 3, 4, 5, 7, 3, 2, 6, 3, 3, 6, 2, 3, 4, 2, 4, 5, 6, 4, 7, 3, 1, 4, 2, 1, 4, 3, 1, 2, 5, 2, 3, 2, 5, 7, 5, 7, 4, 5, 5, 3, 2, 6, 1, 3, 2, 5, 4, 1, 2, 7, 4, 4, 5, 3, 1, 4, 6, 1, 5, 2, 1, 7, 3, 4, 3, 3, 7, 4, 7, 7, 7, 3, 6, 6, 6, 3, 5, 5, 6, 6, 3, 3, 6, 7, 7, 5, 2, 6, 2, 7, 7, 5, 7, 1, 2, 4, 2, 1, 1, 6, 6, 2, 1, 7, 7, 1, 1, 7, 5, 2, 6, 6, 5, 4, 3, 1, 6, 5, 7, 1, 3, 6, 1, 6, 3, 2, 2, 5, 1, 5, 5, 3, 7, 5, 3, 2, 7, 2, 6, 4, 7, 6, 5, 1, 6, 6, 6, 2, 7, 6, 2, 3, 2, 4, 4, 6, 7, 3, 5, 2, 2, 2, 4, 3, 6, 5, 6, 2, 2, 5, 3, 2, 3, 6, 2, 1, 6, 3, 1, 3, 2, 5, 2, 2, 7, 4, 5, 6, 5, 2, 3, 4, 3, 4, 2, 5, 5, 4, 7, 2, 2, 5, 6, 1, 3, 3, 3, 2, 5, 5, 6, 6, 5, 7, 2, 3, 4, 3, 5, 5, 7, 3, 1, 6, 2, 4, 1, 2, 7, 6, 5, 2, 3, 3, 2, 7, 3, 2, 1, 3, 7, 1, 6, 7, 3, 7, 4, 6, 4, 2, 3, 5, 2, 3, 4, 3, 6, 2, 7, 1, 6, 4, 1, 5, 7, 4, 5, 6, 1, 4, 6, 2, 3, 2, 1, 2, 7, 5, 3, 1, 5, 6, 6, 5, 6, 7, 6, 6, 4, 7, 2, 3, 2, 2, 2, 2, 4, 5, 2, 1, 6, 2, 5, 4, 5, 6, 3, 5, 3, 5, 6, 3, 2, 2, 2, 1, 6, 2, 5, 5, 5, 6, 2, 6, 6, 3, 4, 2, 6, 7, 5, 6, 1, 3, 5, 7, 5, 3, 4, 5, 6, 6, 2, 2, 5, 4, 1, 4, 7, 7, 6, 7, 2, 7, 5, 5, 5, 3, 3, 7, 5, 6, 6, 3, 3, 4, 4, 1, 6, 2, 7, 7, 4, 7, 4, 7, 7, 3, 2, 6, 1, 6, 2, 4, 6, 7, 4, 5, 3, 3, 6, 5, 3, 4, 6, 4, 5, 4, 7, 2, 1, 7, 5, 5, 1, 7, 5, 7, 2, 3, 2, 7, 4, 2, 1, 3, 4, 4, 4, 2, 5, 1, 1, 4, 1, 5, 7, 6, 2, 6, 7, 2, 1, 2, 4, 3, 1, 4, 7, 4, 7, 4, 7, 7, 3, 4, 4, 7, 3, 1, 5, 6, 5, 2, 6, 4, 6, 1, 3, 5, 6, 2, 1, 2, 1, 1, 4, 3, 6, 3, 4, 3, 2, 7, 4, 2, 2, 6, 7, 7, 6, 2, 5, 1, 3, 7, 5, 2, 2, 2, 1, 6, 4, 6, 1, 7, 5, 4, 2, 7, 2, 5, 5, 4, 2, 2, 1, 2, 2, 6, 3, 1, 7, 3, 2, 2, 7, 6, 4, 5, 3, 7, 2, 2, 6, 2, 5, 5, 4, 5, 1, 7, 6, 1, 3, 5, 5, 4, 1, 4, 3, 3, 3, 2, 4, 4, 7, 5, 1, 4, 5, 5, 4, 4, 5, 3, 4, 6, 7, 3, 2, 2, 2, 6, 2, 3, 3, 1, 3, 2, 6, 7, 5, 4, 1, 6, 5, 6, 7, 2, 6, 4, 4, 3, 6, 6, 4, 6, 3, 3, 6, 6, 3, 4, 7, 3, 5, 3, 5, 7, 2, 4, 7, 3, 5, 5, 3, 5, 3, 6, 3, 1, 6, 5, 1, 1, 5, 2, 1, 4, 6, 6, 7, 5, 4, 6, 4, 4, 1, 3, 2, 6, 2, 2, 4, 2, 2, 7, 1, 7, 3, 6, 3, 3, 4, 1, 7, 3, 3, 6, 3, 1, 4, 3, 1, 5, 5, 7, 7, 4, 3, 6, 3, 6, 2, 6, 7, 2, 7, 3, 7, 4, 2, 3, 4, 7, 4, 5, 4, 7, 2, 7, 6, 1, 2, 7, 4, 3, 7, 3, 6, 6, 1, 7, 3, 2, 1, 4, 4, 6, 2, 2, 3, 3, 4, 1, 5, 3, 7, 1, 3, 6, 7, 2, 2, 6, 7, 7, 6, 2, 1, 2, 3, 6, 6, 7, 4, 1, 2, 1, 2, 2, 6, 7, 5, 4, 6, 2, 4, 5, 5, 1, 7, 5, 4, 3, 4, 6, 3, 4, 6, 6, 4, 3, 5, 6, 5, 5, 6, 7, 2, 7, 4, 3, 3, 1, 7, 2, 2, 2, 5, 3, 2, 6, 2, 7, 7, 7, 4, 4, 1, 4, 5, 3, 6, 5, 1, 1, 1, 4, 5, 3, 4, 7, 4, 6, 3, 7, 6, 6, 4, 4, 4, 4, 3, 4, 5, 2, 4, 5, 6, 2, 7, 1, 1, 4, 7, 3, 6, 6, 5, 5, 6, 6, 1, 7, 6, 7, 5, 3, 1, 1, 4, 2, 7, 1, 5, 7, 4, 6, 3, 1, 3, 5, 7, 5, 4, 5, 1, 5, 5, 5, 7, 2, 6, 6, 3, 6, 7, 4, 2, 7, 2, 6, 7, 1, 6, 2, 2, 3, 4, 2, 3, 7, 2, 7, 4, 5, 2, 2, 2, 7, 6, 3, 7, 3, 4, 5, 1, 5, 6, 6, 2, 2, 6, 3, 3, 4, 1, 1, 7, 6, 2, 5, 3, 2, 1, 7, 2, 6, 5, 2, 3, 6, 7, 4, 1, 1, 4, 5, 4, 4, 1, 4, 6, 7, 7, 6, 1, 3, 1, 3, 7, 7, 3, 7, 1, 3, 7, 7, 1, 1, 7, 2, 7, 7, 3, 1, 1, 7, 2, 2, 7, 5, 4, 4, 5, 5, 2, 7, 4, 5, 5, 2, 4, 4, 7, 7, 5, 1, 3, 4, 5, 7, 2, 6, 2, 7, 2, 6, 5, 7, 5, 1, 5, 7, 2, 6, 2, 1, 6, 7, 4, 7, 5, 3, 1, 4, 1, 2, 5, 6, 6, 6, 3, 5, 3, 2, 5, 1, 7, 3, 1, 4, 5, 5, 3, 1, 4, 5, 2, 3, 2, 6, 7, 6, 7, 2, 2, 3, 6, 5, 5, 7, 6, 5, 5, 3, 5, 6, 1, 2, 7, 4, 6, 1, 5, 4, 5, 6, 4, 1, 6, 4, 3, 7, 5, 3, 7, 1, 6, 1, 5, 1, 2, 5, 4, 7, 1, 7, 1, 1, 2, 1, 4, 1, 1, 6, 5, 7, 7, 6, 2, 1, 5, 1, 3, 6, 5, 1, 5, 1, 4, 5, 3, 1, 4, 7, 2, 6, 7, 1, 1, 1, 3, 7, 6, 6, 5, 3, 5, 6, 1, 7, 3, 1, 1, 7, 1, 3, 4, 3, 2, 6, 6, 7, 1, 7, 3, 6, 5, 3, 5, 3, 3, 1, 6, 7, 6, 5, 4, 2, 3, 7, 5, 1, 3, 1, 2, 4, 5, 2, 6, 4, 4, 6, 7, 2, 3, 5, 5, 7, 2, 7, 2, 5, 6, 4, 2, 4, 4, 3, 2, 2, 1, 3, 5, 5, 5, 2, 4, 2, 4, 3, 3, 7, 1, 3, 4, 7, 6, 2, 5, 1, 2, 5, 4, 7, 4, 3, 2, 6, 1, 7, 1, 1, 6, 5, 1, 5, 7, 4, 7, 6, 2, 3, 7, 4, 3, 4, 2, 7, 2, 3, 1, 1, 4, 5, 6, 7, 3, 6, 5, 7, 5, 3, 5, 4, 4, 1, 5, 4, 6, 2, 6, 6, 1, 1, 1, 7, 7, 7, 3, 6, 3, 7, 7, 5, 3, 1, 7, 3, 7, 3, 3, 1, 5, 3, 7, 4, 7, 4, 3, 2, 3, 6, 5, 1, 5, 6, 6, 3, 7, 1, 3, 5, 7, 3, 7, 3, 3, 3, 1, 2, 5, 2, 7, 1, 6, 4, 1, 7, 2, 7, 7, 6, 2, 7, 1, 6, 5, 7, 7, 5, 2, 4, 6, 3, 6, 5, 7, 4, 3, 4, 3, 1, 5, 6, 7, 1, 7, 2, 1, 4, 6, 3, 7, 2, 2, 6, 7, 5, 7, 6, 5, 6, 3, 2, 3, 5, 2, 1, 5, 4, 6, 3, 2, 7, 4, 4, 1, 5, 2, 4, 2, 4, 3, 6, 2, 3, 3, 2, 7, 6, 7, 2, 7, 1, 7, 2, 5, 1, 5, 7, 3, 6, 6, 2, 4, 1, 1, 2, 3, 6, 6, 5, 3, 6, 6, 2, 5, 2, 1, 6, 4, 1, 4, 2, 1, 2, 2, 5, 1, 6, 3, 3, 6, 3, 1, 7, 4, 7, 5, 7, 4, 3, 1, 6, 3, 3, 6, 4, 2, 2, 1, 1, 1, 4, 3, 2, 4, 4, 5, 4, 5, 1, 5, 1, 4, 1, 2, 3, 2, 7, 6, 4, 5, 1, 4, 5, 2, 2, 3, 2, 7, 3, 5, 5, 7, 1, 3, 6, 3, 6, 6, 6, 3, 2, 5, 3, 1, 6, 4, 7, 4, 3, 6, 5, 1, 5, 6, 3, 7, 2, 6, 5, 3, 4, 1, 3, 2, 6, 7, 3, 2, 3, 7, 6, 7, 7, 4, 4, 1, 3, 2, 4, 6, 1, 4, 5, 1, 7, 4, 5, 7, 3, 3, 2, 2, 5, 5, 3, 5, 7, 2, 2, 2, 4, 6, 7, 3, 6, 2, 1, 5, 1, 4, 3, 2, 5, 3, 6, 3, 4, 5, 2, 4, 7, 5, 6, 3, 2, 4, 7, 3, 1, 2, 1, 1, 1, 2, 2, 1, 4, 4, 7, 3, 3, 7, 7, 2, 1, 3, 5, 6, 4, 2, 4, 2, 4, 1, 3, 7, 7, 2, 7, 5, 1, 2, 3, 4, 5, 5, 2, 4, 6, 5, 3, 2, 7, 4, 7, 1, 3, 4, 4, 6, 3, 6, 6, 6, 6, 4, 4, 7, 1, 7, 1, 1, 6, 3, 2, 3, 7, 7, 1, 1, 4, 3, 5, 1, 3, 5, 2, 1, 5, 1, 5, 1, 2, 4, 5, 2, 5, 3, 6, 3, 6, 5, 3, 6, 1, 7, 2, 3, 1, 3, 6, 2, 6, 5, 6, 3, 6, 5, 6, 5, 6, 1, 1, 2, 5, 3, 2, 5, 3, 3, 1, 7, 1, 2, 5, 1, 6, 3, 3, 1, 5, 3, 4, 2, 5, 7, 1, 7, 7, 5, 6, 4, 7, 7, 2, 4, 3, 5, 6, 3, 2, 7, 7, 5, 6, 3, 7, 3, 7, 1, 5, 6, 5, 4, 2, 7, 2, 6, 3, 2, 6, 6, 2, 5, 4, 2, 4, 6, 2, 2, 5, 2, 4, 6, 3, 3, 2, 6, 4, 6, 1, 7, 6, 2, 6, 1, 2, 6, 5, 1, 7, 1, 5, 4, 3, 5, 3, 1, 2, 4, 4, 6, 7, 5, 2, 1, 6, 4, 2, 1, 7, 1, 7, 6, 6, 2, 7, 2, 2, 7, 4, 4, 3, 5, 7, 7, 5, 7, 4, 3, 1, 2, 4, 4, 4, 3, 4, 4, 6, 7, 2, 4, 6, 7, 3, 4, 3, 1, 4, 6, 3, 3, 2, 2, 3, 1, 1, 6, 2, 2, 2, 3, 3, 7, 3, 4, 6, 1, 6, 2, 1, 2, 5, 1, 4, 7, 3, 6, 3, 3, 4, 1, 2, 1, 6, 4, 4, 5, 3, 1, 2, 1, 2, 1, 1, 4, 4, 3, 1, 7, 3, 1, 6, 2, 5, 1, 4, 2, 4, 1, 2, 2, 6, 2, 4, 2, 4, 6, 6, 3, 6, 6, 3, 5, 3, 4, 2, 4, 5, 7, 5, 4, 7, 5, 3, 7, 1, 4, 3, 4, 1, 4, 6, 4, 6, 4, 2, 2, 6, 5, 7, 1, 4, 6, 7, 7, 4, 6, 4, 5, 2, 6, 3, 5, 7, 1, 2, 4, 3, 6, 3, 5, 6, 7, 6, 7, 1, 1, 2, 6, 3, 7, 5, 4, 2, 5, 1, 2, 7, 1, 6, 6, 1, 5, 5, 1, 7, 3, 3, 6, 1, 5, 4, 7, 4, 4, 7, 7, 6, 6, 2, 4, 2, 7, 7, 4, 3, 4, 1, 4, 3, 4, 3, 5, 2, 6, 6, 6, 3, 1, 5, 5, 6, 6, 4, 4, 1, 6, 3, 5, 5, 6, 7, 2, 2, 3, 7, 2, 1, 7, 2, 2, 1, 6, 1, 7, 7, 4, 5, 6, 1, 4, 3, 3, 5, 7, 6, 1, 1, 7, 5, 7, 5, 1, 3, 6, 3, 3, 2, 1, 2, 4, 4, 2, 5, 1, 1, 6, 7, 1, 5, 1, 4, 3, 7, 3, 3, 6, 5, 4, 3, 6, 2, 5, 3, 2, 1, 3, 1, 1, 7, 7, 5, 2, 2, 5, 1, 2, 5, 1, 4, 3, 7, 3, 4, 7, 4, 5];
            console.log("test TPI");
        }
        generateInteractionMatrix();
    } */ else {
        convertRecordToSequence();
        generateInteractionMatrix();
    }

}
function flowReset() {
    console.log("flow rest");
    //data process
    preIdx = [-1, -1, -1];
    data.length = 0;
    vardata.length = 0;
    subTime.length = 0;
    sequenceResult.length = 0;
    matrix.length = 0;
    if (module >= 2) {//LUBT, FLSRL
        console.log("hi");
        $("#btnSequenceLog").removeClass("d-none");
        $("#btnMatrixImg").removeClass("d-none");
        $("#btnMatrixXLSX").removeClass("d-none");
    }
    module = 0;
    ticks = 0;
    document.getElementById('module').getElementsByTagName('option')[0].selected = 'selected';
    lastNumber = null;
    group_1 = null;
    group_2 = null;
    for (let key in counts) {
        if (counts.hasOwnProperty(key)) {
            counts[key] = 0;
        }
    }

    //flow control
    getTime = false;
    masterRunning = false;
    masterEnd = false;
    //UI states
    var btnSP = document.getElementById("flowStrPas");
    var btnSR = document.getElementById("flowStpRst");
    btnSP.innerHTML = "Start";
    btnSP.setAttribute("class", "btn btn-primary btn-lg px-4 fs-2");
    btnSR.setAttribute("class", "btn btn-danger btn-lg px-4 fs-2 disabled");
    document.getElementById("MasterTime").innerHTML = "00:00";
    let moduleInfoDiv = document.getElementById("moduleInfo");
    moduleInfoDiv.classList.add('d-none');
    btnGen();
    $("#setting").removeClass('d-none');
    if (!$("#divOperate button").hasClass("disabled")) {
        $("#divOperate button").addClass("disabled");
    }

    clearTimeline();
    clearMatrix();
}

function showResult() {
    createTimeline();
    if (module <= 1) {
        generateMatrixImage();
    }
}

function transpose(inputArray) {
    // find length of longest inner array
    var len = 0;
    for (ii = 0; ii < inputArray.length; ii++) {
        var inputLen = inputArray[ii].length;
        if (inputLen > len) { len = inputLen };
    }
    // if inner arrays length less than longest, add necessary nulls
    for (ii = 0; ii < inputArray.length; ii++) {
        var diff = len - inputArray[ii].length;
        //console.log(diff);
        if (diff > 0) {
            for (jj = 0; jj < diff; jj++) { inputArray[ii].push(null) }
        }
    }
    // return transposed array
    return inputArray[0].map((col, c) => inputArray.map((row, r) => inputArray[r][c]));
}
//info modal
function modalControl() {
    // Get the modal
    var modal = document.getElementById('myModal');
    // Get the button that opens the modal
    var btn = document.getElementById("infoButton");
    // Get the <span> element that closes the modal
    var span = document.getElementsByClassName("close")[0];
    // When the user clicks the button, open the modal 
    btn.onclick = function () {
        modal.style.display = "block";
    }
    // When the user clicks on <span> (x), close the modal
    span.onclick = function () {
        modal.style.display = "none";
    }
    // When the user clicks anywhere outside of the modal, close it
    window.onclick = function (event) {
        if (event.target == modal) {
            modal.style.display = "none";
        }
    }
}
function clearButtonDiv() {
    const myNode = document.getElementById("divButtons");
    while (myNode.firstChild) {
        myNode.removeChild(myNode.lastChild);
    }
}

window.addEventListener("online", function (event) {
    event.stopPropagation();
    void 0;
});

function subArrSum(arr, start, end) {
    if (end == arr.length) {
        end = -1;
    }
    return arr.slice(start - 1, end).reduce((accumulator, currentValue) => accumulator + currentValue, 0);
}

/**
 * 將二進位字串轉換為 ArrayBuffer.
 * 這對於將 XLSX.write() 輸出的二進位字串轉換為 Blob 是必要的.
 * @param {string} s 二進位字串
 * @returns {ArrayBuffer}
 */
function s2ab(s) {
    var buf = new ArrayBuffer(s.length);
    var view = new Uint8Array(buf);
    for (var i = 0; i < s.length; i++) {
        view[i] = s.charCodeAt(i) & 0xFF;
    }
    return buf;
}

/**
 * 淨化檔案名稱或分頁名稱, 移除特殊字元並限制長度.
 * @param {string} name 原始名稱字串
 * @param {number} maxLength 字串允許的最大長度
 * @returns {string} 淨化 followed by 的名稱
 */
function sanitizeName(name, maxLength) {
   
    const sanitized = name.replace(/[\/\\:*?"<>|]/g, '_');
   
    return sanitized.substring(0, maxLength);
}

/**
 * 處理記錄資料, 並將其轉換為 XLSX 格式的 Blob.
 * @returns {Blob} 包含記錄資料的 XLSX Blob
 */
function recordDataProcess() {
   
    var dataT = transpose(data);

   
    var ws = XLSX.utils.aoa_to_sheet(dataT);
    var wb = XLSX.utils.book_new();

   
    const sheetName = sanitizeName("Records", 31);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

   
    var excelBinary = XLSX.write(wb, { bookType: 'xlsx', type: 'binary' });
    var blob = new Blob([s2ab(excelBinary)], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    return blob;
}

function getSequenceLog() {
    convertRecordToSequence();
    var contentString = sequenceResult.join(', ');
    var blobContent = new Blob([contentString], { type: 'text/plain' });
   
    const rawFilename = document.getElementById("filename")?.value || new Date().toLocaleDateString();
   
    var fileName = `${moduleName[module]}_${sanitizeName(rawFilename, 200)}_SequenceLog.txt`;
    download(blobContent, fileName, 'text/plain');
}
function getRecordData() {
   
    const recordsBlob = recordDataProcess();
   
    const rawFilename = document.getElementById("filename")?.value || new Date().toLocaleDateString();
   
    const fileName = `${moduleName[module]}_${sanitizeName(rawFilename, 200)}_Record.xlsx`;
   
    download(recordsBlob, fileName, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}

function getVarData() {
   
    const varAnalysisBlob = variableAnalysis();
   
    const rawFilename = document.getElementById("filename")?.value || new Date().toLocaleDateString();
   
    const fileName = `${moduleName[module]}_${sanitizeName(rawFilename, 200)}_VariableAnalysis.xlsx`;
   
    download(varAnalysisBlob, fileName, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}

function getFreqData() {
   
    const freqAnalysisBlob = frequencyAnalysis();
   
    const rawFilename = document.getElementById("filename")?.value || new Date().toLocaleDateString();
    const fileName = `${moduleName[module]}_${sanitizeName(rawFilename, 200)}_FrequencyAnalysis.xlsx`;
   
    download(freqAnalysisBlob, fileName, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}

function getMatirxXLSX() {
   
    const analysisMatrixBlob = exportMatrixXLSX();
   

    const rawFilename = document.getElementById("filename")?.value || new Date().toLocaleDateString();
    const fileName = `${moduleName[module]}_${sanitizeName(rawFilename, 200)}_InteractionAnalysisMatrix.xlsx`;
   
    download(analysisMatrixBlob, fileName, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}

function calculateRatio(num, den, counts) {
    const getSum = (input) => {
       
        if (typeof input === 'number') return input;

        if (Array.isArray(input)) {
            return input.reduce((acc, item) => {
               
                if (typeof item === 'number') {
                    return acc + item;
                }
               
                else if (Array.isArray(item)) {
                    const [r, c] = item;
                   
                    const rowIdx = (r === 0 ? 10 : r) - 1;
                    const colIdx = (c === 0 ? 10 : c) - 1;
                    return acc + (counts[`${rowIdx}-${colIdx}`] || 0);
                }
                return acc;
            }, 0);
        }
        return 0;
    };

    const numSum = getSum(num);
    const denSum = getSum(den);

    if (denSum === 0) return "NaN";
    return Number(((numSum / denSum) * 100).toFixed(1));
}

function variableAnalysis() {
    var symbles = [
        ["TT", "PT", "SC", "TRR", "TQR", "TRR89", "TQR89", "PIR", "CCR", "SSR", "PSSR", (ticks >= 3000 ? "i/d" : "I/D"), "TPI"],//FIAS
        ["TT", "PT", "SC", "SSR", "TPI", "TRR", "PIR", "PSLR", "RAPS"],//TPI
        ["TT", "PT", "NNOB", "LA", "LB", "NT", "RTUL", "RPUL"],//LUBT
        ["TT", "PL", "NNOB", "PGLR", "PISR", "TPR", "TIR", "RPI"]//FLSRL
    ];
    var variables = [
        ["Teacher talk share", "Student talk share", "Silence or confusion share", "Teacher response ratio", "Teacher question ratio", "Immediate teacher response ratio", "Immediate teacher question ratio", "Student-initiated dialog ratio", "Teacher question and lecture ratio", "Behavior duration share", "Student talk duration ratio", "Indirect to direct teacher influence ratio", "Teacher–student interaction share"],//FIAS
        ["Teacher talk share", "Student talk share", "Silence or confusion share", "Behavior duration share", "Teacher–student interaction share", "Teacher response ratio", "Student-initiated dialog ratio", "Sustained student learning ratio", "Initiated to responsive style ratio"],//TPI
        ["Teacher talk share", "Student talk share", "Non-instructional, non-learning and other activity share", "Language A share", "Language B share", "Nonverbal instruction share", "Teacher language use ratio", "Student language use ratio"],//LUBT
        ["Teacher-guided instruction share", "Student learning share", "Non-instructional, non-learning and other activity share", "Group learning share", "Independent student learning share", "Teacher lecture ratio", "Teacher interaction ratio", "Lecture to interaction ratio"]//FLSRL
    ];
    let results = [];
    let total = 0;
    switch (module.toString()) {
        case '0': // FIAS
            total = subArrSum(subTime, 1, 10);

            // TT: subArrSum(1, 7) / total
            results.push(calculateRatio(subArrSum(subTime, 1, 7), total, counts));

            // PT: subArrSum(8, 9) / total
            results.push(calculateRatio(subArrSum(subTime, 8, 9), total, counts));

            // SC: subTime[9] / total
            results.push(calculateRatio(subTime[9], total, counts));

            // TRR: subArrSum(1, 3) / (subArrSum(1, 3) + subArrSum(6, 7))
            results.push(calculateRatio(subArrSum(subTime, 1, 3), (subArrSum(subTime, 1, 3) + subArrSum(subTime, 6, 7)), counts));

            // TQR: subTime[3] / subArrSum(4, 5)
            results.push(calculateRatio(subTime[3], subArrSum(subTime, 4, 5), counts));

            // TRR89
            results.push(calculateRatio([[8, 1], [8, 2], [8, 3], [9, 1], [9, 2], [9, 3]], [[8, 1], [8, 2], [8, 3], [8, 6], [8, 7], [9, 1], [9, 2], [9, 3], [9, 6], [9, 7]], counts));

            // TQR89
            results.push(calculateRatio([[8, 4], [9, 4]], [[8, 4], [8, 5], [9, 4], [9, 5]], counts));

            // PIR: subTime[8] / subArrSum(8, 9)
            results.push(calculateRatio(subTime[8], subArrSum(subTime, 8, 9), counts));

            // CCR [(4,4)+(4,5)+(5,4)+(5,5)]/[C4+C5]
            results.push(calculateRatio([matrix[3][3], matrix[3][4], matrix[4][3], matrix[4][4]], subArrSum(subTime, 4, 5), counts));

            // SSR [(1,1)+(2,2)+(3,3)+(4,4)+(5,5)+(6,6)+(7,7)+(8,8)+(9,9)+(0,0)]/total
            results.push(calculateRatio([matrix[1][1], matrix[2][2], matrix[3][3], matrix[4][4], matrix[5][5], matrix[6][6], matrix[7][7], matrix[8][8], matrix[9][9], matrix[0][0]], total, counts));

            // PSSR
            results.push(calculateRatio([matrix[7][7], matrix[8][8]], subArrSum(subTime, 8, 9), counts));

           
            const idNum = ticks >= 3000 ? subArrSum(subTime, 1, 3) : subArrSum(subTime, 1, 4);
            const idDen = ticks >= 3000 ? subArrSum(subTime, 6, 7) : subArrSum(subTime, 5, 7);
            results.push(calculateRatio(idNum, idDen, counts));

            // TPI [(1,8)+(1,9)+(2,8)+(2,9)+(3,8)+(3,9)+(4,8)+(4,9)+(5,8)+(5,9)+(6,8)+(6,9)+(7,8)+(7,9)+(8,1)+(8,2)+(8,3)+(8,4)+(8,5)+(8,6)+(8,7)+(9,1)+(9,2)+(9,3)+(9,4)+(9,5)+(9,6)+(9,7)]/total
            results.push(calculateRatio([matrix[0][7], matrix[0][8], matrix[1][7], matrix[1][8], matrix[2][7], matrix[2][8], matrix[3][7], matrix[3][8], matrix[4][7], matrix[4][8], matrix[5][7], matrix[5][8], matrix[6][7], matrix[6][8], matrix[7][0], matrix[7][1], matrix[7][2], matrix[7][3], matrix[7][4], matrix[7][5], matrix[7][6], matrix[8][0], matrix[8][1], matrix[8][2], matrix[8][3], matrix[8][4], matrix[8][5], matrix[8][6]], total, counts));

            break;

        case '1': // TPI
           
            total = subArrSum(subTime, 1, 7);

            // TT: 100 * [C1 + C2] / total
            results.push(calculateRatio(subArrSum(subTime, 1, 2), total, counts));

            // PT: 100 * [C3 + C4] / total
            results.push(calculateRatio(subArrSum(subTime, 3, 4), total, counts));

            // SC: 100 * [C5 + C6 + C7] / total
            results.push(calculateRatio(subArrSum(subTime, 5, 7), total, counts));

            // SSR: 100 * [(1,1)+(2,2)...+(9,9)] / total
            results.push(calculateRatio([matrix[1][1], matrix[2][2], matrix[3][3], matrix[4][4], matrix[5][5], matrix[6][6], matrix[0][0]], total, counts));

            // TPI: 100 * [(1,3)+(1,4)+(2,3)+(2,4)] / total
            results.push(calculateRatio([matrix[0][2], matrix[0][3], matrix[1][2], matrix[1][3]], total, counts));

            // TRR: 100 * [C2] / [C1 + C2]
            results.push(calculateRatio(subTime[1], subArrSum(subTime, 1, 2), counts));

            // PIR: 100 * [C3] / [C3 + C4]
            results.push(calculateRatio(subTime[2], subArrSum(subTime, 3, 4), counts));

            // PSLR: 100 * [(3,3)+(4,4)] / [C3 + C4]
            results.push(calculateRatio([matrix[3][3], matrix[4][4]], subArrSum(subTime, 3, 4), counts));

            // RAPS: 100 * [C1] / [C2]
            results.push(calculateRatio(subTime[0], subTime[1], counts));

            break;

        case '2':// LUBT
           
            total = subArrSum(subTime, 1, 9);

            // TT: 100 * [C1 + C2] / total
            results.push(calculateRatio(subArrSum(subTime, 1, 2), total, counts));

            // PT: 100 * [C5 + C6] / total
            results.push(calculateRatio(subArrSum(subTime, 5, 6), total, counts));

            // NNOB: 100 * [C4 + C8 + C9] / total
            results.push(calculateRatio(subTime[3] + subTime[7] + subTime[8], total, counts));

            // LA: 100 * [C1 + C5] / total
            results.push(calculateRatio(subTime[0] + subTime[4], total, counts));

            // LB: 100 * [C2 + C6] / total
            results.push(calculateRatio(subTime[1] + subTime[5], total, counts));

            // NT: 100 * [C3 + C7] / total
            results.push(calculateRatio(subTime[2] + subTime[6], total, counts));

            // RTUL: 100 * [C1] / [C2]
            results.push(calculateRatio(subTime[0], subTime[1], counts));

            // RPUL: 100 * [C5] / [C6]
            results.push(calculateRatio(subTime[4], subTime[5], counts));
            break;

        case '3': // FLSRL
            total = subArrSum(subTime, 1, 9);

            // TT: 100 * [C1 + C2 + C3] / total
            results.push(calculateRatio(subArrSum(subTime, 1, 3), total, counts));

            // PL: 100 * [C5 + C6 + C7] / total
            results.push(calculateRatio(subArrSum(subTime, 5, 7), total, counts));

            // NNOB: 100 * [C4 + C8 + C9] / total
            results.push(calculateRatio(subTime[3] + subTime[7] + subTime[8], total, counts));

            // PGLR: 100 * [C5 + C6] / [C5 + C6 + C7]
            results.push(calculateRatio(subArrSum(subTime, 5, 6), subArrSum(subTime, 5, 7), counts));

            // PISR: 100 * [C7] / [C5 + C6 + C7]
            results.push(calculateRatio(subTime[6], subArrSum(subTime, 5, 7), counts));

            // TPR: 100 * [C1] / [C1 + C2 + C3]
            results.push(calculateRatio(subTime[0], subArrSum(subTime, 1, 3), counts));

            // TIR: 100 * [C2 + C3] / [C1 + C2 + C3]
            results.push(calculateRatio(subArrSum(subTime, 2, 3), subArrSum(subTime, 1, 3), counts));

            // RPI: 100 * [C1] / [C2 + C3]
            results.push(calculateRatio(subTime[0], subArrSum(subTime, 2, 3), counts));
            break;

    }
    vardata = [
        ["Variable", "Symbol", "Result (%)"]
    ];

    for (var i = 0; i < symbles[module].length; i++) {
        let resultValue = results[i];

       
        if (!Number.isFinite(resultValue)) {
           
            resultValue = 'devide by zero';
        }

        vardata.push([`${i + 1}.${variables[module][i]}`, symbles[module][i], resultValue]);
    }

   
    var ws = XLSX.utils.aoa_to_sheet(vardata);
    var wb = XLSX.utils.book_new();

   
    const sheetName = sanitizeName("VariableAnalysis", 31);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

   
    var excelBinary = XLSX.write(wb, { bookType: 'xlsx', type: 'binary' });
    return new Blob([s2ab(excelBinary)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

function frequencyAnalysis() {
    var actCombination = [
        ["Student talk (response) followed by Accepts student feelings", "Student talk (response) followed by Praises or encourages", "Student talk (response) followed by Accepts or uses student ideas", "Student talk (response) followed by Asks questions", "Student talk (response) followed by Lectures", "Student talk (response) followed by Gives directions", "Student talk (response) followed by Criticizes or justifies authority", "Student talk (response) followed by Silence or confusion", "Student talk (initiation) followed by Accepts student feelings", "Student talk (initiation) followed by Praises or encourages", "Student talk (initiation) followed by Accepts or uses student ideas", "Student talk (initiation) followed by Asks questions", "Student talk (initiation) followed by Lectures", "Student talk (initiation) followed by Gives directions", "Student talk (initiation) followed by Criticizes or justifies authority", "Student talk (initiation) followed by Silence or confusion", "Teacher question followed by Lectures", "Teacher question followed by Student talk (response)", "Teacher question followed by Silence or confusion"],
        [''],
        ['Teacher speaks language A followed by Student speaks language A', 'Teacher speaks language A followed by Student speaks language B', 'Teacher speaks language A followed by Student nonverbal learning', 'Teacher speaks language A followed by Student non-learning activity', 'Teacher speaks language B followed by Student speaks language A', 'Teacher speaks language B followed by Student speaks language B', 'Teacher speaks language B followed by Student nonverbal learning', 'Teacher speaks language B followed by Student non-learning activity', 'Student speaks language A followed by Teacher speaks language A', 'Student speaks language A followed by Teacher speaks language B', 'Student speaks language A followed by Teacher nonverbal instruction', 'Student speaks language A followed by Teacher non-instructional activity', 'Student speaks language B followed by Teacher speaks language A', 'Student speaks language B followed by Teacher speaks language B', 'Student speaks language B followed by Teacher nonverbal instruction', 'Student speaks language B followed by Teacher non-instructional activity'],
        ['Teacher-guided lecture+Within-group learning', 'Teacher-guided lecture+Between-group learning', 'Teacher-guided lecture+Independent student learning', 'Teacher-guided lecture+Student non-learning activity', 'Teacher-guided questioning+Within-group learning', 'Teacher-guided questioning+Between-group learning', 'Teacher-guided questioning+Independent student learning', 'Teacher-guided questioning+Student non-learning activity', 'Teacher-guided feedback or review+Within-group learning', 'Teacher-guided feedback or review+Between-group learning', 'Teacher-guided feedback or review+Independent student learning', 'Teacher-guided feedback or review+Student non-learning activity', 'Teacher non-instructional activity+Within-group learning', 'Teacher non-instructional activity+Between-group learning', 'Teacher non-instructional activity+Independent student learning', 'Teacher non-instructional activity+Student non-learning activity']
    ];
    var numCombination = [
        ['8->1', '8->2', '8->3', '8->4', '8->5', '8->6', '8->7', '8->0', '9->1', '9->2', '9->3', '9->4', '9->5', '9->6', '9->7', '9->0', '4->5', '4->8', '4->0'],
        [''],
        ['1->5', '1->6', '1->7', '1->8', '2->5', '2->6', '2->7', '2->8', '5->1', '5->2', '5->3', '5->4', '6->1', '6->2', '6->3', '6->4'],
        ['1+5', '1+6', '1+7', '1+8', '2+5', '2+6', '2+7', '2+8', '3+5', '3+6', '3+7', '3+8', '4+5', '4+6', '4+7', '4+8']
    ];

    var freqdata = [
        ["Behavior combination", "Button combination", "Count"]
    ];
    var idx = 0;
    for (let k in counts) {
        freqdata.push([`${idx + 1}.${actCombination[module][idx]}`, numCombination[module][idx], counts[k]]);
        idx++;
    }

   
    var ws = XLSX.utils.aoa_to_sheet(freqdata);
    var wb = XLSX.utils.book_new();

   
    const sheetName = sanitizeName("FrequencyAnalysis", 31);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

   
    var excelBinary = XLSX.write(wb, { bookType: 'xlsx', type: 'binary' });
    return new Blob([s2ab(excelBinary)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

function download(content, fileName, mimeType) {
    var a = document.createElement('a');
    mimeType = mimeType || 'application/octet-stream';

    if (navigator.msSaveBlob) { // IE10
       
        navigator.msSaveBlob(content, fileName);
    } else if (URL && 'download' in a) { // HTML5 A[download]
       
        a.href = URL.createObjectURL(content);
        a.setAttribute('download', fileName);
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
           
            URL.revokeObjectURL(a.href);
        }, 100);
    } else {
       
       
        void 0;
        const reader = new FileReader();
        reader.onload = function (e) {
            location.href = e.target.result;
        };
        reader.readAsDataURL(content);
    }
}

async function downloadZipFile() {
   
    if (typeof JSZip === 'undefined') {
        void 0;
        alert("The ZIP export requires JSZip. Check that its script loaded.");
        return;
    }

    if (typeof XLSX === 'undefined') {
        void 0;
        alert("The ZIP export requires the XLSX script.");
        return;
    }

    const zip = new JSZip();

   
    const rawFilename = document.getElementById("filename")?.value || new Date().toLocaleDateString();
   
    const filenameValue = sanitizeName(rawFilename, 200);
    const zipFilename = `MTC_${filenameValue}_AllFileZip.zip`;

    if (module <= 1) {
       
        if (module <= 1) {
            try {
                convertRecordToSequence();
                var contentString = sequenceResult.join(', ');
                var sequenceLogBlob = new Blob([contentString], { type: 'text/plain' });
                zip.file(`${moduleName[module]}_${filenameValue}_SequenceLog.txt`, sequenceLogBlob);
                void 0;

            } catch (error) {
                void 0;
            }
        }

       
        let matrixCanvas = document.getElementById("matrixCanvas");
        if (!matrixCanvas) {
            generateMatrixImage();
            matrixCanvas = document.getElementById("matrixCanvas");
        }
        if (matrixCanvas) {
            try {
                const matrixBlob = await new Promise(resolve => matrixCanvas.toBlob(resolve, 'image/png'));
                zip.file(`${moduleName[module]}_${filenameValue}_InteractionAnalysisMatrix.png`, matrixBlob);
                void 0;
            } catch (error) {
                void 0;
            }
        } else {
            void 0;
        }

       
        try {
           
            const recordsBlob = exportMatrixXLSX();
            zip.file(`${moduleName[module]}_${filenameValue}_InteractionAnalysisMatrix.xlsx`, recordsBlob);
            void 0;
        } catch (error) {
            void 0;
        }
    }

   
    try {
       
        const recordsBlob = recordDataProcess();
        zip.file(`${moduleName[module]}_${filenameValue}_Record.xlsx`, recordsBlob);
        void 0;
    } catch (error) {
        void 0;
    }

   
    let timelineCanvas = document.getElementById("timeLineCanvas");
    if (!timelineCanvas) {
        createTimeline();
        timelineCanvas = document.getElementById("timeLineCanvas");
    }
    if (timelineCanvas) {
        try {
            const timelineBlob = await new Promise(resolve => timelineCanvas.toBlob(resolve, 'image/png'));
            zip.file(`${moduleName[module]}_${filenameValue}_Timeline.png`, timelineBlob);
            void 0;
        } catch (error) {
            void 0;
        }
    } else {
        void 0;
    }

   
    try {
       
        const varAnalysisBlob = variableAnalysis();
        zip.file(`${moduleName[module]}_${filenameValue}_VariableAnalysis.xlsx`, varAnalysisBlob);
        void 0;
    } catch (error) {
        void 0;
    }

   
    if (module !== 1) { // TPI (module 1) does not have frequency analysis
        try {
           
            const freqAnalysisBlob = frequencyAnalysis();
            zip.file(`${moduleName[module]}_${filenameValue}_FrequencyAnalysis.xlsx`, freqAnalysisBlob);
            void 0;
        } catch (error) {
            void 0;
        }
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


document.addEventListener("DOMContentLoaded", () => {
    const {el, all, obj, num, str, list, clock} = ObservationRecovery;
    const modules = id => id < 2 ? MODULES[id] : MODULES[id].flat();
    el("filename").addEventListener("input", () => {
        filename = sanitizeName(el("filename").value || new Date().toLocaleDateString(), 200);
    });
    ObservationRecovery.install("MTC", {
        config: () => ({module: Number(el("module").value)}),
        validConfig: c => obj(c) && num(c.module) && c.module < MODULES.length,
        apply(c) { el("module").value = c.module; btnGen(); },
        capture: () => getTime || masterEnd ? {phase: masterEnd ? "stopped" : "active",
            data: {data, vardata, ticks, subTime, startTime, counts, lastNumber, group_1, group_2, sequenceResult, matrix, preIdx}} : null,
        validState(s,c,phase) {
            const count = modules(c.module).length;
            const numericId = v => v === null || ((num(v) || str(v) && /^\d+$/.test(v)) && Number(v) < count);
            return obj(s) && num(s.ticks) && str(s.startTime) &&
                list(s.data, row => Array.isArray(row) && str(row[0]) && row.slice(1).every(num), count * 2, count * 2) &&
                list(s.subTime, num, count, count) && obj(s.counts) && Object.values(s.counts).every(num) &&
                list(s.preIdx, value => value === -1 || phase === "active" && value !== null && numericId(value), 3, 3) &&
                [s.lastNumber, s.group_1, s.group_2].every(numericId) &&
                Array.isArray(s.vardata) && Array.isArray(s.sequenceResult) && Array.isArray(s.matrix);
        },
        reset() { ticker.stop(); flowReset(); },
        restore(s, phase) {
            flowStart();
            ({data, vardata, ticks, subTime, startTime, counts, lastNumber, group_1, group_2, sequenceResult, matrix, preIdx} = s);
            el("MasterTime").textContent = clock(ticks);
            all("#divButtons input").forEach(input => { input.checked = preIdx.some(id => String(id) === input.id); });
            masterRunning = false;
            masterEnd = phase === "stopped";
            $("#divButtons label").addClass("disabled");
            $("#flowStrPas").text(masterEnd ? "Start" : "Resume").toggleClass("disabled", masterEnd);
            if (masterEnd) {
                $("#flowStpRst").removeClass("btn-warning").addClass("btn-danger").text("Reset");
                $("#divOperate button").removeClass("disabled");
                $("#btnSequenceLog, #btnMatrixImg, #btnMatrixXLSX").toggleClass("d-none", module >= 2);
            }
        },
        resume: () => flowResume()
    });
});
