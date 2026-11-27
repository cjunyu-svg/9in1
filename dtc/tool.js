// initialize data-array
var data = [];
var textData = [];
function clearData() {
    data = [];
    textData = [];
}

var tmp;
var ticks = 0;
var masterRunning = false;
var running = []; // as many as buttons
var startTime;
var getTime = false;
var rename = false;

var $bm = $("#bM");
var $rsmStp = $("#resetStop");

// Saving data as csv-file, default filename is current date 
var filename = new Date().toLocaleDateString();
document.getElementById("filename").value = filename;

var ismobile = isMobile();
function isMobile() {
    try {
        document.createEvent("TouchEvent");
        $("#divText").parent().attr("class", "col-12 mx-auto");
        return true;
    } catch (e) {
        document.getElementById("reminder").classList.add("d-none");
        $("#divText").parent().attr("class", "col-12 col-md-10 col-lg-8 mx-auto");
        return false;
    }
}

// Add button
function addButton(name) {
    buttons = document.getElementById("divButtons");
    var numOfButtons = buttons.childElementCount;

    var id = "b" + parseInt(numOfButtons);
    var functionName = "timeStamp('" + parseInt(numOfButtons) + "')";
    var btn = document.createElement("button");
    var inptdiv = document.createElement("div");
    inptdiv.setAttribute("class", "d-grid col-8 col-sm-7 col-md-5 col-lg-4");

    btn.id = id;
    btn.className = "btn btn-primary fs-3 mb-2";
    btn.setAttribute("onclick", functionName);
    btn.style.border = "5px #0d6efd solid";
    btn.textContent = name;
    inptdiv.appendChild(btn);
    document.getElementById("divButtons").appendChild(inptdiv);

    running.push(false);
}

// Remove Button
function removeInput() {
    if (masterRunning) return alert("No removing buttons while timer is running!");
    buttons = document.getElementById("divButtons")
    var numOfButtons = buttons.childElementCount;
    if (numOfButtons > 2) {
        buttons.removeChild(buttons.lastChild);
        running.pop();
    }
    else { alert("There are 2 buttons at least."); }
}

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
    ++ticks; // time goes up
    var minutes = Math.floor(ticks / 60);
    var seconds = ticks - (60 * minutes);
    if (seconds.toString().length < 2) { seconds = '0' + seconds.toString() }
    if (minutes.toString().length < 2) { minutes = '0' + minutes.toString() }
    document.getElementById("MasterTime").innerHTML = minutes + ':' + seconds;
    dtcSave();
};

// Define what to do if something goes wrong
var doError = function () {
    console.warn('The drift exceeded the interval.');
};

// (The third argument is optional)
var ticker = new AdjustingInterval(doWork, 1000, doError);


function masterStartStop() {
    if (!getTime) {
        saveButtons();
        createButtons();

        $("#infoDiv").addClass('d-none');
        if (ismobile) {
            $("#reminder").addClass("d-none");
        }

        //flow control
        getTime = true;

        //data process
        $("#divButtons button").get().forEach(function (btn) {
            data.push(['start ' + btn.textContent]);
            data.push(['stop ' + btn.textContent]);
        });

        var time = new Date();
        var h = time.getHours() < 10 ? "0" + time.getHours() : time.getHours();
        var m = time.getMinutes() < 10 ? "0" + time.getMinutes() : time.getMinutes();
        startTime = h + ":" + m;
    }

    if (masterRunning == false) {//to start/resume
        ticker.start();
        masterRunning = true;

        $bm.removeClass("btn-primary");
        $bm.addClass("btn-warning");
        $bm.html("Pause");

        $rsmStp.html("Stop");

        $('#divText').find('input, button').prop('disabled', false);
        $("#divButtons button").removeClass("disabled");
    } else {//to pause
        ticker.stop();
        stopAll();
        $bm.addClass("btn-success");
        $bm.removeClass("btn-warning");
        $bm.html("Resume");
        masterRunning = false;
        $("#divButtons button").addClass("disabled");
        $('#divText').find('input, button').prop('disabled', true);
    }
    dtcSave();
}

function resetStop() {
    if (!getTime) {
        if (dtcHasSession() && !confirm("Reset will clear the observation and text notes. Continue?")) return;
        dtcReset();
        return;
    }
    ticker.stop();
    stopAll();
    masterRunning = false;
    getTime = false;
    $bm.addClass("disabled");
    $rsmStp.text("Reset");
    $("#divButtons button").addClass("disabled");
    $("#divText button").prop("disabled", true);
    $(dtcDraft).prop("disabled", false).prop("readOnly", true);
    $("#divOperate button").removeClass("disabled");
    dtcSave();
}

function dtcReset() {
    ticker.stop();
    masterRunning = false;
    getTime = false;
    ticks = 0;
    clearData();
    clearTimeline();
    dtcDraft.value = "";
    document.getElementById("MasterTime").textContent = "00:00";
    $bm.removeClass("disabled btn-warning btn-success").addClass("btn-primary").text("Start");
    $rsmStp.text("Reset");
    $("#infoDiv").removeClass("d-none");
    $("#reminder").toggleClass("d-none", !ismobile);
    $("#divText").find("input, button").prop("disabled", true);
    $(dtcDraft).prop("readOnly", false);
    $("#divOperate button").addClass("disabled");
    dtcExport.disabled = true;
    dtcBackupStatus.textContent = "";
    dtcClearSnapshot();
    inptGen();
}

function stopAll() {
    for (var ii = 0; ii < running.length; ii++) {
        if (running[ii] == true) {
            data[ii * 2 + 1].push(ticks);
            document.getElementById("b" + ii).style.border = "";
            running[ii] = false;
        }
    }
}

function timeStamp(input) {
    if (!masterRunning) return;
    var idx = parseInt(input);
    if (running[idx] == false) {
        data[idx * 2].push(ticks);

        document.getElementById("b" + input).style.border = "solid 5px #3ddc97";
        running[idx] = true;
    }
    else {
        data[idx * 2 + 1].push(ticks);
        /* document.getElementById("b" + input).style.background = "#0d6efd"; */
        document.getElementById("b" + input).style.border = "solid 5px #0d6efd";
        running[idx] = false;
    }
    dtcSave();
}

function transpose(inputArray) {
   
    var len = Math.max(...inputArray.map(arr => arr.length));
    return Array.from({length: len}, (_, col) => inputArray.map(row => row[col] ?? null));
}

function getData() {
    var dataT = transpose(data);
    var ws = XLSX.utils.aoa_to_sheet(dataT);
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    var wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'binary' });

    function s2ab(s) {
        var buf = new ArrayBuffer(s.length);
        var view = new Uint8Array(buf);
        for (var i = 0; i < s.length; i++) view[i] = s.charCodeAt(i) & 0xFF;
        return buf;
    }

    var content = s2ab(wbout);
    download(content, "DTC_" + filename + "_record.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
}
function getTextData() {
    if (textData.length == 0) {
        alert("There are no text notes.");
        return;
    }

   
    var dataT = [["No.", "Submission time", "Note text"]];
    textData.forEach(function (ary, index) {
        dataT.push([(index + 1), ary[0], ary[1]]);
    });

    var ws = XLSX.utils.aoa_to_sheet(dataT);
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "TextData");

    var wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'binary' });

    function s2ab(s) {
        var buf = new ArrayBuffer(s.length);
        var view = new Uint8Array(buf);
        for (var i = 0; i < s.length; i++) view[i] = s.charCodeAt(i) & 0xFF;
        return buf;
    }

    var content = s2ab(wbout);
    download(content, 'DTC_' + filename + '_textrecord.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
// Original function for downloading csv by Arne H. Bitubekk @
// https://stackoverflow.com/questions/14964035/how-to-export-javascript-array-info-to-csv-on-client-side
// The download function takes a CSV string, the filename and mimeType as parameters
function download(content, fileName, mimeType) {
    var a = document.createElement('a');
    mimeType = mimeType || 'application/octet-stream';
    if (navigator.msSaveBlob) { // IE10
        navigator.msSaveBlob(new Blob([content], {
            type: mimeType
        }), fileName);
    } else if (URL && 'download' in a) { //html5 A[download]
        a.href = URL.createObjectURL(new Blob([content], {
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

let dtcSetupNames;
function saveButtons() {
    dtcSetupNames = currentButtonNames();
    try {
        localStorage.setItem("dtcButtonNames", JSON.stringify(dtcSetupNames));
    } catch (error) {
        // Recording and manual backups also work without browser storage.
    }
}



function enterEvent(event) {
    if (event.keyCode === 13 && !event.shiftKey && !event.ctrlKey && masterRunning) {
        event.preventDefault();
        sendText();
    }
}

function clearButtonDiv() {
    const myNode = document.getElementById("divButtons");
    while (myNode.firstChild) {
        myNode.removeChild(myNode.lastChild);
    }
}

function inptGen() {
    clearButtonDiv();
    running = [];
    if (!dtcSetupNames) {
        try {
            const names = JSON.parse(localStorage.getItem("dtcButtonNames"));
            if (Array.isArray(names) && names.length >= 2 && names.length <= 12) {
                dtcSetupNames = names.map(String);
            }
        } catch (error) {
            // Defaults remain available if browser storage is unavailable.
        }
    }
    (dtcSetupNames || ["1", "2", "3", "4", "5", "6"]).forEach(addInput);
}

function addInput(iptName) {
    var workDiv = document.getElementById("divButtons");
    var iptNum = workDiv.childElementCount;
    if (iptNum < 12) {
        var inptdiv = document.createElement("div");
        var inpt = document.createElement("input");
        var lbl = document.createElement("label");

        inptdiv.setAttribute("class", "form-floating col-8 col-sm-7 col-md-5 col-lg-4")

        inpt.id = "input" + (iptNum + 1);
        inpt.setAttribute("class", "form-control border border-primary");
        inpt.type = "text";
        inpt.value = (iptName == '' ? (iptNum + 1) : iptName);
        inpt.maxLength = "20";

        lbl.innerHTML = "Button " + (iptNum + 1);
        lbl.setAttribute("for", inpt.id);

        inptdiv.appendChild(inpt);
        inptdiv.appendChild(lbl);
        workDiv.appendChild(inptdiv);
        running.push(false);
    } else {
        alert("There are 12 buttons at most.");
    }
}

function createButtons() {
    clearButtonDiv();
    running = [];
    dtcSetupNames.forEach(addButton);
}

function sendText() {
    if (!masterRunning) return;
    var text = document.getElementById("recordText").value;
    if (text != "") {
        textData.push([ticks, text]);
        document.getElementById("recordText").value = "";
        dtcSave();
    }
}

function downloadZipFile() {
    var zip = new JSZip();

    if (!document.getElementById("canvas")) {
        createTimeline();
    }
    var img = document.getElementById("canvas").toDataURL("image/png");
    img = img.split('base64,')[1];
    zip.file("DTC_" + document.getElementById("filename").value.replace(/([^0-9A-z\u4e00-\u9fa5]|[\^_])/g, '_') + "_timeline.png", img, { base64: true });

   
    var dataT = transpose(data);
    var ws1 = XLSX.utils.aoa_to_sheet(dataT);
    var wb1 = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb1, ws1, "Sheet1");
    var wbout1 = XLSX.write(wb1, { bookType: 'xlsx', type: 'array' });
    zip.file("DTC_" + document.getElementById("filename").value.replace(/([^0-9A-z\u4e00-\u9fa5]|[\^_])/g, '_') + '_record.xlsx', wbout1);

   
    if (textData.length > 0) {
        var textDataXlsx = [["No.", "Submission time", "Note text"]];
        textData.forEach((ary, idx) => {
            textDataXlsx.push([(idx + 1), ary[0], ary[1]]);
        });

        var ws2 = XLSX.utils.aoa_to_sheet(textDataXlsx);
        var wb2 = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb2, ws2, "TextData");
        var wbout2 = XLSX.write(wb2, { bookType: 'xlsx', type: 'array' });
        zip.file("DTC_" + document.getElementById("filename").value.replace(/([^0-9A-z\u4e00-\u9fa5]|[\^_])/g, '_') + '_textrecord.xlsx', wbout2);
    }
    zip.generateAsync({ type: "blob" }).then(function (content) {
        saveAs(content, "DTC_" + document.getElementById("filename").value.replace(/([^0-9A-z\u4e00-\u9fa5]|[\^_])/g, '_') + "_all_files.zip");
    });
}
window.addEventListener("online", function (event) {
    event.stopPropagation();
    void 0;
});

var UTC_PRESETS_KEY = "dtcButtonPresetsV1";

function readPresets() {
    var raw = localStorage.getItem(UTC_PRESETS_KEY);
    var items = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(items)) throw new Error("Invalid settings format");
    return items;
}

function presetMessage(message) {
    document.getElementById("presetStatus").textContent = message;
}

function refreshPresets(selectedId) {
    try {
        var presets = readPresets();
        var select = document.getElementById("presetSelect");
        select.replaceChildren(new Option("Select a setting", ""));
        presets.forEach(function (preset) {
            select.add(new Option(preset.name, preset.id));
        });
        if (selectedId) select.value = selectedId;
    } catch (error) {
        presetMessage("Unable to read saved settings: " + error.message);
    }
}

function currentButtonNames() {
    var inputs = document.querySelectorAll("#divButtons input");
    if (inputs.length) return Array.from(inputs).map(function (input, index) {
        return input.value.trim() || String(index + 1);
    });
    return Array.from(document.querySelectorAll("#divButtons button")).map(function (button) {
        return button.textContent;
    });
}

function savePreset() {
    try {
        var names = currentButtonNames();
        if (!names.length) return presetMessage("There are no buttons to save.");
        var presets = readPresets();
        var now = new Date();
        var dateName = String(now.getFullYear()) + String(now.getMonth() + 1).padStart(2, "0") + String(now.getDate()).padStart(2, "0");
        var sequence = presets.reduce(function (max, item) {
            return item.createdDate === dateName ? Math.max(max, Number(item.sequence) || 0) : max;
        }, -1) + 1;
        var name = sequence === 0 ? dateName : dateName + "-" + sequence;
        while (presets.some(function (item) { return item.name === name; })) {
            sequence++;
            name = dateName + "-" + sequence;
        }
        var id = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
        presets.push({ id: id, name: name, buttons: names, createdDate: dateName, sequence: sequence });
        localStorage.setItem(UTC_PRESETS_KEY, JSON.stringify(presets));
        refreshPresets(id);
        presetMessage("Saved setting: " + name + ".");
    } catch (error) {
        presetMessage("Unable to save settings. Check whether this browser allows local storage.");
    }
}

function selectedPreset(presets) {
    var id = document.getElementById("presetSelect").value;
    return presets.find(function (item) { return item.id === id; });
}

var presetRenameId = null;

function renamePreset() {
    try {
        var presets = readPresets();
        var preset = selectedPreset(presets);
        if (!preset) return presetMessage("Select a setting to rename.");
        presetRenameId = preset.id;
        var input = document.getElementById("presetNewName");
        input.value = preset.name;
        document.getElementById("renameControls").hidden = false;
        presetMessage("Enter a new name, then select Save name.");
        input.focus();
        input.select();
    } catch (error) {
        presetMessage("Unable to read settings. Check whether this browser allows local storage.");
    }
}

function cancelPresetRename() {
    presetRenameId = null;
    document.getElementById("renameControls").hidden = true;
    presetMessage("Rename canceled.");
}

function confirmPresetRename() {
    try {
        var presets = readPresets();
        var preset = presets.find(function (item) { return item.id === presetRenameId; });
        if (!preset) return presetMessage("Setting not found. Select it again.");
        var name = document.getElementById("presetNewName").value.trim();
        if (!name) return presetMessage("Enter a setting name.");
        if (presets.some(function (item) { return item.id !== preset.id && item.name === name; })) {
            return presetMessage("This name is already in use. Choose another name.");
        }
        preset.name = name;
        localStorage.setItem(UTC_PRESETS_KEY, JSON.stringify(presets));
        refreshPresets(preset.id);
        presetRenameId = null;
        document.getElementById("renameControls").hidden = true;
        presetMessage("Renamed to " + name + ".");
    } catch (error) {
        presetMessage("Unable to rename the setting. Check whether this browser allows local storage.");
    }
}



const DTC_SESSION_KEY = "dtcObservationSessionV1";
const dtcDraft = document.getElementById("recordText");
const dtcFilename = document.getElementById("filename");
const dtcStatus = document.getElementById("dtcSaveStatus");
const dtcBackupStatus = document.getElementById("dtcBackupStatus");
const dtcExport = document.getElementById("dtcExportBackup");
const dtcImport = document.getElementById("dtcImportBackup");
let dtcLastSnapshot = null;

function dtcHasSession() {
    return getTime || data.length > 0;
}

function dtcSnapshot() {
    return {
        format: "DTC-observation",
        version: 1,
        buttons: currentButtonNames(),
        timeline: data,
        notes: textData,
        seconds: ticks,
        activeMarks: running.slice(0, data.length / 2),
        startedAt: startTime,
        phase: getTime ? "in-progress" : "stopped",
        filename: dtcFilename.value,
        draft: dtcDraft.value
    };
}

function dtcSave() {
    dtcExport.disabled = !dtcHasSession();
    if (!dtcHasSession()) return;
    const snapshot = JSON.stringify(dtcSnapshot());
    if (snapshot === dtcLastSnapshot) return;
    try {
        localStorage.setItem(DTC_SESSION_KEY, snapshot);
        dtcLastSnapshot = snapshot;
        dtcStatus.textContent = "Recording saved in this browser.";
    } catch (error) {
        dtcStatus.textContent = "Could not autosave. Select Download observation backup to save this recording.";
    }
}

function dtcClearSnapshot() {
    try {
        localStorage.removeItem(DTC_SESSION_KEY);
        dtcLastSnapshot = null;
        dtcStatus.textContent = "Recording is saved automatically in this browser once you start.";
    } catch (error) {
        dtcStatus.textContent = "Unable to clear the browser snapshot. Reloading may restore the previous recording.";
    }
}

function dtcParseSnapshot(raw) {
    const saved = JSON.parse(raw);
    const valid = (condition) => {
        if (!condition) throw new Error("This is not a complete and compatible DTC backup.");
    };
    valid(saved && saved.format === "DTC-observation" && saved.version === 1);
    const {buttons, timeline, notes, seconds, activeMarks, startedAt, phase, filename, draft} = saved;
    const namesValid = Array.isArray(buttons) && buttons.length >= 2 && buttons.length <= 12 &&
        buttons.every(name => typeof name === "string");
    valid(namesValid && Number.isSafeInteger(seconds) && seconds >= 0);
    valid(typeof startedAt === "string" && /^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(startedAt));
    valid(typeof filename === "string" && typeof draft === "string");
    valid(phase === "in-progress" || phase === "stopped");
    valid(Array.isArray(activeMarks) && activeMarks.length === buttons.length &&
        activeMarks.every(mark => typeof mark === "boolean" && (phase === "in-progress" || !mark)));
    const timeValid = time => Number.isSafeInteger(time) && time >= 0 && time <= seconds;
    valid(Array.isArray(timeline) && timeline.length === buttons.length * 2 &&
        timeline.every(row => Array.isArray(row) && typeof row[0] === "string" && row.slice(1).every(timeValid)));
    buttons.forEach((name, index) => {
        const starts = timeline[index * 2].slice(1);
        const stops = timeline[index * 2 + 1].slice(1);
        valid(starts.length === stops.length + Number(activeMarks[index]));
        valid(starts.every((time, i) => (!i || time >= stops[i - 1]) && (i === stops.length || time <= stops[i])));
        timeline[index * 2][0] = "start " + name;
        timeline[index * 2 + 1][0] = "stop " + name;
    });
    valid(Array.isArray(notes) && notes.every(note =>
        Array.isArray(note) && note.length === 2 && timeValid(note[0]) && typeof note[1] === "string"));
    return saved;
}

function dtcRestore(saved) {
    ticker.stop();
    clearTimeline();
    ticks = saved.seconds;
    data = saved.timeline;
    textData = saved.notes;
    startTime = saved.startedAt;
    getTime = saved.phase === "in-progress";
    masterRunning = false;
    dtcSetupNames = saved.buttons;
    createButtons();
    running = saved.activeMarks;
    $("#divButtons button").addClass("disabled").each(function (index) {
        if (running[index]) this.style.borderColor = "#3ddc97";
    });
    document.getElementById("MasterTime").textContent = sec2time(ticks);
    dtcFilename.value = filename = saved.filename;
    dtcDraft.value = saved.draft;
    $("#infoDiv, #reminder").addClass("d-none");
    $("#divText").find("input, button").prop("disabled", true);
    $(dtcDraft).prop("disabled", getTime).prop("readOnly", !getTime);
    $bm.removeClass("disabled btn-primary btn-warning btn-success");
    $bm.addClass(getTime ? "btn-success" : "btn-primary disabled").text(getTime ? "Resume" : "Start");
    $rsmStp.text(getTime ? "Stop" : "Reset");
    $("#divOperate button").toggleClass("disabled", getTime);
    dtcExport.disabled = false;
}

function dtcRestoreLocal() {
    try {
        const raw = localStorage.getItem(DTC_SESSION_KEY);
        if (!raw) return;
        dtcRestore(dtcParseSnapshot(raw));
        dtcLastSnapshot = raw;
        dtcStatus.textContent = getTime
            ? "Previous recording restored and paused. Select Resume to continue."
            : "The completed recording was restored. You can download the results.";
    } catch (error) {
        dtcStatus.textContent = "Unable to read the saved recording. You can import a JSON backup.";
    }
}

dtcExport.addEventListener("click", () => {
    if (!dtcHasSession()) return;
    const backupName = dtcFilename.value.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-") || "observation";
    const backup = new Blob([JSON.stringify(dtcSnapshot(), null, 2)], {type: "application/json"});
    saveAs(backup, "DTC_" + backupName + "_observation-backup.json");
    dtcBackupStatus.textContent = "Backup sent to the browser for download.";
});

dtcImport.addEventListener("change", async () => {
    const file = dtcImport.files[0];
    if (!file) return;
    dtcImport.value = "";
    try {
        const saved = dtcParseSnapshot(await file.text());
        if (dtcHasSession() && !confirm("Importing this backup will replace the current recording. Continue?")) {
            dtcBackupStatus.textContent = "Import canceled.";
            return;
        }
        dtcRestore(saved);
        dtcSave();
        dtcBackupStatus.textContent = getTime
            ? "Backup imported and paused. Select Resume to continue."
            : "The completed recording was imported. You can download the results.";
    } catch (error) {
        dtcBackupStatus.textContent = "Import failed. Choose a valid DTC JSON backup.";
    }
});

function applyPreset() {
    try {
        const preset = selectedPreset(readPresets());
        if (!preset) return presetMessage("Select a setting to apply.");
        if (dtcHasSession() && !confirm("Applying this setting will discard the current observation and notes. Continue?")) return;
        localStorage.setItem("dtcButtonNames", JSON.stringify(preset.buttons));
        dtcSetupNames = preset.buttons;
        dtcReset();
        presetMessage("Applied " + preset.name + ".");
    } catch (error) {
        presetMessage("Unable to apply the setting. Check whether this browser allows local storage.");
    }
}

dtcDraft.addEventListener("input", dtcSave);
dtcFilename.addEventListener("input", () => {
    filename = dtcFilename.value;
    dtcSave();
});
window.addEventListener("pagehide", dtcSave);
document.addEventListener("visibilitychange", () => {
    if (document.hidden) dtcSave();
});

let dtcTouchStart;
document.addEventListener("touchstart", event => {
    const target = event.target;
    dtcTouchStart = event.touches.length === 1 && window.scrollY <= 0 &&
        !target.closest?.("input, textarea, select, [contenteditable]") ? event.touches[0] : null;
    for (let node = target; dtcTouchStart && node && node !== document.body; node = node.parentElement) {
        if (node.scrollTop > 0) dtcTouchStart = null;
    }
}, {passive: true});
document.addEventListener("touchmove", event => {
    if (!dtcTouchStart || event.touches.length !== 1 || window.scrollY > 0 || !event.cancelable) return;
    const touch = event.touches[0];
    const dy = touch.clientY - dtcTouchStart.clientY;
    if (dy > 4 && dy > Math.abs(touch.clientX - dtcTouchStart.clientX)) event.preventDefault();
}, {passive: false});
const dtcEndTouch = () => { dtcTouchStart = null; };
document.addEventListener("touchend", dtcEndTouch, {passive: true});
document.addEventListener("touchcancel", dtcEndTouch, {passive: true});
