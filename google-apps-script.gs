/**
 * google apps script — doPost handler for digital clinic
 *
 * setup:
 * 1. open google sheets > extensions > apps script
 * 2. paste this code into Code.gs
 * 3. click deploy > new deployment > web app
 * 4. set "who has access" to "anyone"
 * 5. copy the web app url and set it as VITE_GOOGLE_SCRIPT_URL in your .env file
 */

function doPost(e) {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);

    if (sheet.getLastRow() === 0) {
        sheet.appendRow([
            "timestamp",
            "pangalan",
            "edad",
            "tirahan",
            "kabuhayan",
            "internet_users_at_home",
            "gadgets",
            "internet_connection",
            "apps_used",
            "gambling",
            "online_issues",
            "help_needed"
        ]);
    }

    sheet.appendRow([
        data.timestamp,
        data.pangalan,
        data.edad,
        data.tirahan,
        data.kabuhayan,
        data.internet_users_at_home,
        data.gadgets,
        data.internet_connection,
        data.apps_used,
        data.gambling,
        data.online_issues,
        data.help_needed
    ]);

    // force the internet_users_at_home column (F) to plain text
    // so google sheets doesn't auto-convert "1-2" and "3-5" into dates
    var lastRow = sheet.getLastRow();
    sheet.getRange(lastRow, 6).setNumberFormat("@");

    return ContentService
        .createTextOutput(JSON.stringify({ status: "success" }))
        .setMimeType(ContentService.MimeType.JSON);
}

/**
 * doGet — returns all sheet data as JSON for the dashboard
 * strips pii fields (pangalan, tirahan)
 *
 * important: after adding this, you must create a new deployment
 * (deploy > new deployment > web app) for the GET endpoint to work
 */
function doGet() {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // use getDisplayValues() instead of getValues() so that
    // columns formatted as dates still return the display text
    var data = sheet.getDataRange().getDisplayValues();

    if (data.length <= 1) {
        return ContentService
            .createTextOutput(JSON.stringify([]))
            .setMimeType(ContentService.MimeType.JSON);
    }

    var headers = data[0];
    var records = [];

    for (var i = 1; i < data.length; i++) {
        var row = {};
        for (var j = 0; j < headers.length; j++) {
            row[headers[j]] = data[i][j];
        }

        // only return analytics fields — no pii (pangalan, tirahan stripped)
        records.push({
            timestamp: row.timestamp || "",
            edad: Number(row.edad) || 0,
            kabuhayan: row.kabuhayan || "",
            internet_users_at_home: row.internet_users_at_home || "",
            gadgets: row.gadgets || "",
            internet_connection: row.internet_connection || "",
            apps_used: row.apps_used || "",
            gambling: row.gambling || "",
            online_issues: row.online_issues || "",
            help_needed: row.help_needed || ""
        });
    }

    return ContentService
        .createTextOutput(JSON.stringify(records))
        .setMimeType(ContentService.MimeType.JSON);
}
