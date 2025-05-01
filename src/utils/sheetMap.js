// Import the required library (make sure to include the XLSX library in your project)
import XLSX from "xlsx-js-style";

export const downloadSheet = (ledgerData) => {
  const data = ledgerData;
  const mappedData = mapDataToCSV(data);
  const workbook = XLSX.utils.book_new();

  const headerRows = [
    ["General Ledger of Transactions", "", "", ""],
    [],
    [
      "Broker",
      "",
      "",
      "",
      "Account Details",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "Premium Finance Transaction",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "Payments Transaction",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
    ],
    [
      "Broker Name",
      "Broker Office Address",
      "User",
      "User Email",
      "Named Insured",
      "City, State",
      "Policy Number",
      "Eff Date",
      "Carrier",
      "Coverage Type",
      "Pavo ID",
      "Premium",
      "Broker Fees",
      "Taxes",
      "Total",
      "Account Debit",
      "Transaction Type",
      "Premium Finance",
      "PF Company",
      "Date PFA Signed",
      "Amount Financed",
      "Down Payment",
      "Installment #",
      "Installment Amount",
      "Auto Pay Setup",
      "PF Down Payment",
      "PF Installment Payment",
      "Direct Payment",
      "Payment Amount",
      "Payment Date",
      "Date Cleared",
      "Payment ID",
      "Type",
      "Status",
      "Payment Vendor",
    ],
  ];

  // Create worksheet with merged headers

  const dataRows = mappedData.map((dataRow) => Object.values(dataRow));
  const combinedData = [...headerRows, ...dataRows];
  const worksheet = XLSX.utils.aoa_to_sheet(combinedData);
  const columnWidths = headerRows[3].map(() => ({ width: 30 }));
  worksheet["!cols"] = columnWidths;

  // Define merges for headers
  worksheet["!merges"] = [
    { s: { c: 0, r: 0 }, e: { c: 3, r: 1 } },
    { s: { c: 0, r: 2 }, e: { c: 3, r: 2 } },
    { s: { c: 4, r: 2 }, e: { c: 17, r: 2 } },
    { s: { c: 18, r: 2 }, e: { c: 24, r: 2 } },
    { s: { c: 25, r: 2 }, e: { c: 34, r: 2 } },
  ];

  const createStyle = (bgColor) => {
    const effectiveBgColor = bgColor || "FFFFFF";
    
    return{
      fill: {
        fgColor: { rgb: effectiveBgColor },
      },
      font: {
        bold: true,
        italic: true,
        sz: 12,
        color: { rgb: "000000" }, // Black text
      },
      alignment: {
        horizontal: "center",
        vertical: "center",
      },
    };
  };

  // Define colors for each merged range
  const styles = [
    createStyle("aeaeae"),
    createStyle("84e291"),
    createStyle("e97132"),
    createStyle("83caeb"),
    createStyle(null, true),
  ];

  // Apply styles to each merged cell range
  const mergeCells = [
    "A3", // Merged A3:D3
    "E3", // Merged E3:R3
    "S3",
    "AA3",
  ];

  const generalLedgerCell = "A1";
  worksheet[generalLedgerCell] = {
    v: "General Ledger of Transactions",
    s: styles[4], // Bold and size 20 style
  };

  mergeCells.forEach((cell, index) => {
    // Apply the corresponding style
    if (styles[index]) {
      worksheet[cell].s = styles[index];
    }

    if (index == 3) {
      const range = { s: { c: 25, r: 2 }, e: { c: 34, r: 2 } };
      for (let col = range.s.c; col <= range.e.c; col++) {
        const cellRef = XLSX.utils.encode_cell({ r: range.s.r, c: col });
        if (!worksheet[cellRef]) {
          worksheet[cellRef] = {};
        }
        worksheet[cellRef].s = styles[index];
      }
    }
  });

  const headerRowIndex = 3;
  headerRows[headerRowIndex].forEach((_, colIndex) => {
    const cellRef = XLSX.utils.encode_cell({ r: headerRowIndex, c: colIndex });
    worksheet[cellRef] = {
      v: headerRows[headerRowIndex][colIndex],
      s: styles[4],
    };
  });

  // Append the worksheet to the workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, "Payments");

  // Export the workbook to a file
  XLSX.writeFile(workbook, "Ledger of transactions.xlsx");
};

export const mapDataToCSV = (dataArray) => {
  return dataArray.map((paymentData) => {
    return {
      "Broker Name": paymentData.agency_name,
      "Broker Office Address": paymentData.broker_office_address,
      User: paymentData.user_name,
      "User Email": paymentData.user_email
        ? paymentData.user_email
        : "Not available",
      "Named Insured": paymentData.insured_name,
      "City, State": paymentData.insured_address,
      "Policy Number": paymentData.policy_number || "empty",
      "Eff Date": paymentData.effective_date ? new Date(paymentData.effective_date).toLocaleDateString("en-US") : "",
      Carrier: paymentData.carrier,
      "Coverage Type": paymentData.coverage_type,
      "Pavo ID": paymentData.pavo_id,
      Premium: paymentData.premium,
      "Broker Fees": paymentData.total_broker_fee,
      Taxes: paymentData.total_tax_fee,
      Total: paymentData.total,
      "Account Debit": paymentData.total,
      "Transaction Type": paymentData.endorsement_uid,
      "Premium Finance": paymentData.pf_company ? "Yes" : "No",
      "PF Company": paymentData.pf_company,
      "Date PFA Signed": paymentData.date_pfa_signed ? new Date(paymentData.date_pfa_signed).toLocaleDateString("en-US") : "Not available",
      "Amount Financed": paymentData.amount_financed,
      "Down Payment": paymentData.down_payment,
      "Installment #": paymentData.number_of_payments,
      "Installment Amount": paymentData.payment_amount,
      "Auto Pay Setup": paymentData.has_recurring_scheduled ,
      "PF Down Payment": paymentData.pf_down_payment == 1 ? "Yes" : "No",
      "PF Installment Payment":paymentData.pf_installment_payment == 1 ? "Yes" : "No",
      "Direct Payment": paymentData.pf_company ? "No" : "Yes",
      "Payment Amount": paymentData.paid_amount || "",
      "Payment Date": paymentData.payment_date ? new Date(paymentData.payment_date).toLocaleDateString("en-US") : "",
      "Date Cleared": paymentData.payment_date ? new Date(paymentData.payment_date).toLocaleDateString("en-US") : "",
      "Payment ID": paymentData.transaction_id || "Not available",
      Type: paymentData.payment_method || "",
      Status: paymentData.status,
      "Payment Vendor": "epay",
    };
  });
};
