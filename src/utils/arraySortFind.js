// Sort Alphabetically Line of Business
export function sortLOBs(LOBs) {
  return [...LOBs].sort((a, b) => a.lobName.localeCompare(b.lobName));
}

// Sort Alphabetically Carriers
export function sortCarriers(Carriers) {
  return [...Carriers].sort((a, b) =>
    a.carrier_name.localeCompare(b.carrier_name)
  );
}

// Sort Alphabetically Intermediaries
export function sortIntermediaries(Intermediaries) {
  return [...Intermediaries].sort((a, b) => {
    // Values to keep at the top
    const topValues = ["None", "Not Listed"];

    // If a is a top value and b is not, a should come first
    if (
      topValues.includes(a.intermediary_name) &&
      !topValues.includes(b.intermediary_name)
    ) {
      return -1;
    }

    // If b is a top value and a is not, b should come first
    if (
      topValues.includes(b.intermediary_name) &&
      !topValues.includes(a.intermediary_name)
    ) {
      return 1;
    }

    // If both a and b are top values, preserve their original order
    if (
      topValues.includes(a.intermediary_name) &&
      topValues.includes(b.intermediary_name)
    ) {
      return (
        topValues.indexOf(a.intermediary_name) -
        topValues.indexOf(b.intermediary_name)
      );
    }

    // If neither a nor b is a top value, sort them alphabetically
    return a.intermediary_name.localeCompare(b.intermediary_name);
  });
}

// Find intermediary Uid and display name
export function findIntermediary(Intermediaries, uid) {
  const found = Intermediaries.find((item) => item.intermediary_uid === uid);
  return found.name;
}

// Find Carrier Uid and display Name
export function findCarrier(Carriers, uid) {
  const found = Carriers.find((item) => item.carrier_uid === uid);
  return found.name;
}

// Find LOBs Uid and display Name
export function findLOB(LOBs, uid) {
  if (LOBs.length === 0) {
    return "";
  }
  
  const found = LOBs.find((item) => item.lobUid === uid);
  return found.lobName;
}
