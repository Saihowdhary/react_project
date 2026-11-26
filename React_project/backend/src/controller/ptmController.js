import { queryAs400, getPtmLibrary } from '../db/as400.js';

// Columns pulled from PTMENT (Pay Time Maintenance entries), matching the
// fields used by HR086A/HR086D for absence begin/return date & time,
// reason code, status and hours.
const PTM_COLUMNS = `
  PTMEMP#  AS empNo,
  PTMABDATE AS absenceBeginDate,
  PTMABTIME AS absenceBeginTime,
  PTMRTDATE AS returnDate,
  PTMRTTIME AS returnTime,
  PTMERSNCD AS reasonCode,
  PTMSTAT   AS status,
  PTMHRS    AS hours,
  PTMEHAR   AS hourlyApprovalReq,
  PTMSAPR   AS supervisorApproval,
  PTMHAPR   AS hrApproval
`;

// Shared query used by both the REST endpoint and the socket.io poller in
// server.js, so there is a single place that defines "all PTM entries".
export async function getPtmEntriesForBroadcast({ empNo, status } = {}) {
  const library = getPtmLibrary();

  const conditions = [];
  const params = [];

  if (empNo) {
    conditions.push('PTMEMP# = ?');
    params.push(empNo);
  }
  if (status) {
    conditions.push('PTMSTAT = ?');
    params.push(status);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const sql = `
    SELECT ${PTM_COLUMNS}
    FROM ${library}.PTMENT
    ${whereClause}
    ORDER BY PTMABDATE DESC, PTMEMP#
    FETCH FIRST 500 ROWS ONLY
  `;

  return queryAs400(sql, params);
}

export async function getPtmEntries(req, res) {
  try {
    const { empNo, status } = req.query;
    const rows = await getPtmEntriesForBroadcast({ empNo, status });
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error fetching PTM entries:', error.message);
    res.status(500).json({ message: 'Unable to retrieve PTM entries from AS400.' });
  }
}

export async function getPtmEntryByEmp(req, res) {
  try {
    const library = getPtmLibrary();
    const { empNo } = req.params;

    const sql = `
      SELECT ${PTM_COLUMNS}
      FROM ${library}.PTMENT
      WHERE PTMEMP# = ?
      ORDER BY PTMABDATE DESC
    `;

    const rows = await queryAs400(sql, [empNo]);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error fetching PTM entry:', error.message);
    res.status(500).json({ message: 'Unable to retrieve PTM entry from AS400.' });
  }
}
