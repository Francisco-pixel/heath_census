const c = console.log,
    d = document,
    $ = a => d.querySelector(a),
    $$ = a => d.querySelectorAll(a);

const DOM_SELECTOR = {
    "CONDITION": "condition",
    "ADD_PATIENT": "addPatient",
    "REPORT": "report",
    "BTN_SEARCH": "btnSearch",
    "NAME": "name",
    "INPUT": "input",
    "AGE": "age",
    "CONDITION_INPUT": "conditionInput",
    "RESULT": "result"
};

const addPatientButton = $(`#${DOM_SELECTOR.ADD_PATIENT}`);
const report = $(`#${DOM_SELECTOR.REPORT}`);
const btnSearch = $(`#${DOM_SELECTOR.BTN_SEARCH}`);
const patients = [];
const MESSAGES = {
    "ERROR": {
        "NOT_ARRAY": "The provided data is not an array.",
        "NO_DATA": "No data available to display.",
        "FETCH_ERROR": "Error fetching data from the API.",
        "ERROR": "error"
    }
}
const APIS = {
    'HEALTH_ANALYSIS': './data/health_analysis.json'
}
function addPatient() {
    const name = $(`#${DOM_SELECTOR.NAME}`).value;
    const gender = $(`${DOM_SELECTOR.INPUT}[name="gender"]:checked`);
    const age = $(`#${DOM_SELECTOR.AGE}`).value;
    const condition = $(`#${DOM_SELECTOR.CONDITION}`).value;

    if (name && gender && age && condition) {
        patients.push({ name, gender: gender.value, age, condition });
        resetForm();
        generateReport();
    }
}

function resetForm() {
    $(`#${DOM_SELECTOR.NAME}`).value = "";
    $(`${DOM_SELECTOR.INPUT}[name="gender"]:checked`).checked = false;
    $(`#${DOM_SELECTOR.AGE}`).value = "";
    $(`#${DOM_SELECTOR.CONDITION}`).value = "";
}

function generateReport() {
    const numPatients = patients.length;
    const Conditions = {
        "Diabetes": 0,
        "Tiroides": 0,
        "Presión Arterial Alta": 0
    }
    const conditionsCount = {
        ...Conditions
    };
    const genderConditionsCount = {
        Male: {
            ...Conditions
        },
        Female: {
            ...Conditions
        },
    };
    for (const patient of patients) {
        conditionsCount[patient.condition]++;
        genderConditionsCount[patient.gender][patient.condition]++;
    }

    report.innerHTML = `Number of patients: ${numPatients}<br><br>`;
    report.innerHTML += `Conditions Breakdown:<br>`;
    for (const condition in conditionsCount) {
        report.innerHTML += `${condition}: ${conditionsCount[condition]}<br>`;
    }

    report.innerHTML += `<br>Gender-Based Conditions:<br>`;
    for (const gender in genderConditionsCount) {
        report.innerHTML += `${gender}:<br>`;
        for (const condition in genderConditionsCount[gender]) {
            report.innerHTML += `&nbsp;&nbsp;${condition}: ${genderConditionsCount[gender][condition]}<br>`;
        }
    }
}

addPatientButton.addEventListener("click", addPatient);

async function searchCondition() {
    const input = $(`#${DOM_SELECTOR.CONDITION_INPUT}`).value.toLowerCase();
    const resultDiv = $(`#${DOM_SELECTOR.RESULT}`);
    resultDiv.innerHTML = '';
    const data = await fetchData(APIS.HEALTH_ANALYSIS);
    const {baseURL} = data;
    const condition = data.conditions.find(item => item.name.toLowerCase() === input);

    if (condition) {
        const symptoms = condition.symptoms.join(', ');
        const prevention = condition.prevention.join(', ');
        const treatment = condition.treatment;

        resultDiv.innerHTML += `<h2>${condition.name}</h2>`;
        resultDiv.innerHTML += `<img src="${baseURL}${condition.imagesrc}" alt="hjh">`;

        resultDiv.innerHTML += `<p><strong>Symptoms:</strong> ${symptoms}</p>`;
        resultDiv.innerHTML += `<p><strong>Prevention:</strong> ${prevention}</p>`;
        resultDiv.innerHTML += `<p><strong>Treatment:</strong> ${treatment}</p>`;
    } else {
        resultDiv.innerHTML = 'Condition not found.';
    }

}
btnSearch.addEventListener('click', searchCondition);

async function fetchData(api) {
    try {
        const res = await fetch(`${api}?t=${Date.now()}`);
        if (!res.ok) throw new Error(`${MESSAGES.ERROR.FETCH_ERROR}: ${res.status} ${res.statusText}`);
        const data = await res.json();
        return data;
    } catch (error) {
        console.error(`${error.name}: ${error.message}`);
        return { [MESSAGES.ERROR.ERROR]: error.message };
    }
}