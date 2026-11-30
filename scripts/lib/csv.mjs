export function csvCell(value){const text=String(value??"");return '"'+text.replace(/"/g,'""')+'"';}
export function toCsv(rows){if(!Array.isArray(rows)||!rows.every(Array.isArray))throw new TypeError("CSV rows must be arrays");return rows.map(row=>row.map(csvCell).join(",")).join("\r\n")+"\r\n";}
