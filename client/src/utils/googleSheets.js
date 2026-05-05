import axios from 'axios';

const expectedHeadersMapping = [
    { key: "Id", excel: "Id" },
    { key: "Start_time", excel: "Start time" },
    { key: "Completion_time", excel: "Completion time" },
    { key: "Email", excel: "Email" },
    { key: "Name", excel: "Name" },
    { key: "Email_ID", excel: "Email ID" },
    { key: "Mentor_Name", excel: "Mentor Name" },
    { key: "Track", excel: "Track" },
    { key: "Program_Name", excel: "Program Name" },
    { key: "Course_Name", excel: "Course Name" },
    { key: "Sprint_Number", excel: "Sprint Number" },
    { key: "Issue_Logged_On", excel: "Issue Logged On" },
    { key: "Learning_Activity", excel: "Learning Activity" },
    { key: "Type_of_Defect", excel: "Type of Defect" },
    { key: "Priority_of_Defect", excel: "Priority of Defect" },
    { key: "Issue_Defect_Exact_Details", excel: "Issue / Defect Exact Details" },
    { key: "Issue_Resolved_By", excel: "Issue Resolved By" },
    { key: "Date_of_Resolution", excel: "Date of Resolution" },
    { key: "Resolution_Details", excel: "Resolution Details" },
    { key: "Resolution_Uploaded_on_LMS", excel: "Resolution Uploaded on LMS" },
    { key: "Is_Issue_Closed", excel: "Is Issue Closed? (Delivery Team Confirmation)" },
    { key: "TAT", excel: "TAT" }
];

function excelDateToJSDate(serial) {
    if (!serial || isNaN(serial)) return serial;
    const date = new Date(Math.round((serial - 25569) * 86400 * 1000));
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function calculateTAT(loggedOn, resolvedOn) {
    if (!loggedOn || !resolvedOn) return null;
    
    const start = typeof loggedOn === 'number' ? new Date(Math.round((loggedOn - 25569) * 86400 * 1000)) : new Date(loggedOn);
    const end = typeof resolvedOn === 'number' ? new Date(Math.round((resolvedOn - 25569) * 86400 * 1000)) : new Date(resolvedOn);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
    
    const diffTime = end - start;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 ? diffDays : null;
}

let cache = null;
let lastFetch = 0;
const CACHE_TTL = 60000; // 60 seconds

export async function fetchIssues() {
    const now = Date.now();
    if (cache && (now - lastFetch < CACHE_TTL)) {
        return cache;
    }

    const SPREADSHEET_ID = import.meta.env.VITE_SPREADSHEET_ID;
    const GOOGLE_API_KEY = import.meta.env.VITE_GOOGLE_API_KEY;
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/Sheet1?key=${GOOGLE_API_KEY}`;

    try {
        const response = await axios.get(url);
        const values = response.data.values;

        if (!values || values.length <= 1) return [];

        const rows = values.slice(1);
        const data = rows.map(row => {
            const item = {};
            expectedHeadersMapping.forEach((header, index) => {
                let val = row[index] !== undefined ? row[index] : "";
                
                if (['Id', 'Sprint_Number', 'TAT'].includes(header.key)) {
                    const num = parseFloat(val);
                    if (!isNaN(num)) val = num;
                }

                if (['Start_time', 'Completion_time', 'Issue_Logged_On', 'Date_of_Resolution'].includes(header.key)) {
                    if (typeof val === 'number') {
                        val = excelDateToJSDate(val);
                    }
                }
                
                item[header.key] = val;
            });

            if ((item.TAT === "" || item.TAT === null) && item.Issue_Logged_On && item.Date_of_Resolution) {
                item.TAT = calculateTAT(item.Issue_Logged_On, item.Date_of_Resolution);
            }

            return item;
        });

        cache = data;
        lastFetch = now;
        return data;
    } catch (error) {
        console.error("Error fetching from Google Sheets:", error.response?.data || error.message);
        if (cache) return cache;
        throw new Error("Failed to fetch data from Google Sheets.");
    }
}

export async function fetchSummary() {
    const issues = await fetchIssues();
    
    const summary = {
        total: issues.length,
        open: issues.filter(i => String(i.Is_Issue_Closed).toLowerCase() !== 'yes').length,
        closed: issues.filter(i => String(i.Is_Issue_Closed).toLowerCase() === 'yes').length,
        avgTAT: 0,
        byProgram: {},
        byTrack: {},
        byPriority: {},
        byDefectType: {},
        byMentor: {},
        bySprint: {}
    };

    let totalTAT = 0;
    let countWithTAT = 0;

    issues.forEach(issue => {
        const addToGroup = (group, value) => {
            if (!value) return;
            group[value] = (group[value] || 0) + 1;
        };

        addToGroup(summary.byProgram, issue.Program_Name);
        addToGroup(summary.byTrack, issue.Track);
        addToGroup(summary.byPriority, issue.Priority_of_Defect);
        addToGroup(summary.byDefectType, issue.Type_of_Defect);
        addToGroup(summary.byMentor, issue.Mentor_Name);
        addToGroup(summary.bySprint, issue.Sprint_Number);

        if (issue.TAT !== "" && issue.TAT !== null) {
            const tat = parseFloat(issue.TAT);
            if (!isNaN(tat)) {
                totalTAT += tat;
                countWithTAT++;
            }
        }
    });

    summary.avgTAT = countWithTAT > 0 ? parseFloat((totalTAT / countWithTAT).toFixed(1)) : 0;
    return summary;
}
