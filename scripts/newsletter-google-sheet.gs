/**
 * ============================================================================
 * DARAFORT SERVERLESS GOOGLE SHEETS HUB + BUILT-IN HTML NEWSLETTER SENDER
 * ============================================================================
 *
 * WHAT THIS SINGLE SCRIPT DOES FOR YOU (100% FREE, NO BACKEND NEEDED):
 * 1. `Subscribers` Tab:
 *    Auto-deduplicated master email list of everyone who willingly dropped their
 *    email via the Footer Newsletter, Blog Articles, Contact Form, Demo Modal,
 *    or Price Calculator Quote tool.
 * 2. `Leads & Inquiries` Tab:
 *    Full log of Contact Us submissions, Demo Requests, and Price Quotes—plus
 *    instant email notifications to `NOTIFY_EMAIL` so sales never misses a lead.
 * 3. `Newsletter Composer` Tab + Custom Top Menu (`📬 Darafort Mailer`):
 *    Write a Subject, Headline, Body, and Button Link right inside Google Sheets
 *    and click `📬 Darafort Mailer -> Send Newsletter to All Subscribers` to send
 *    a branded #0056B8 Darafort HTML newsletter directly from your Google Sheet!
 *
 * 2-MINUTE SETUP:
 * 1. Open https://sheets.new and name the sheet "Darafort Subscribers & Leads".
 * 2. Click Extensions -> Apps Script, replace all code with this file, and Save (Ctrl+S).
 * 3. Run `setupSheets` once from the toolbar dropdown (or reload the Google Sheet and
 *    click `📬 Darafort Mailer -> 1. Initialize Sheet Tabs`).
 * 4. Click Deploy (top right) -> New deployment -> Web app:
 *      - Execute as: "Me"
 *      - Who has access: "Anyone"
 * 5. Copy the `/exec` Web App URL and add it to `.env` and Vercel Environment Variables:
 *      VITE_NEWSLETTER_SHEET_URL=https://script.google.com/macros/s/YOUR_ID/exec
 */

const SUBSCRIBERS_SHEET = 'Subscribers';
const LEADS_SHEET = 'Leads & Inquiries';
const COMPOSER_SHEET = 'Newsletter Composer';

// Set your team inbox below to receive instant email alerts on new leads/subscribers:
const NOTIFY_EMAIL = 'contact@darafort.com';
const SENDER_NAME = 'Darafort Logistics';

/**
 * Adds the custom "📬 Darafort Mailer" menu inside Google Sheets.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('📬 Darafort Mailer')
    .addItem('1. Initialize Sheet Tabs', 'setupSheets')
    .addSeparator()
    .addItem('2. Send Test Newsletter (to Test Email)', 'sendTestNewsletter')
    .addItem('3. Send Newsletter to All Subscribers', 'sendNewsletterToAll')
    .addToUi();
}

function setupSheets() {
  getOrCreateSubscribersSheet();
  getOrCreateLeadsSheet();
  getOrCreateComposerSheet();
}

function styleHeaderRow(sheet, headers, widths) {
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  const range = sheet.getRange(1, 1, 1, headers.length);
  range.setBackground('#0056B8');
  range.setFontColor('#FFFFFF');
  range.setFontWeight('bold');
  sheet.setFrozenRows(1);

  for (var i = 0; i < widths.length; i++) {
    sheet.setColumnWidth(i + 1, widths[i]);
  }
}

function getOrCreateSubscribersSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SUBSCRIBERS_SHEET);
  if (!sheet) sheet = ss.insertSheet(SUBSCRIBERS_SHEET);

  if (sheet.getLastRow() === 0) {
    styleHeaderRow(
      sheet,
      [
        'Date Subscribed (WAT)',
        'Email Address',
        'Full Name',
        'Company',
        'Source',
        'Page Path',
        'Status',
        'Last Newsletter Sent',
      ],
      [180, 250, 180, 180, 160, 160, 110, 180]
    );
  }
  return sheet;
}

function getOrCreateLeadsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(LEADS_SHEET);
  if (!sheet) sheet = ss.insertSheet(LEADS_SHEET);

  if (sheet.getLastRow() === 0) {
    styleHeaderRow(
      sheet,
      [
        'Date (WAT)',
        'Inquiry Type',
        'Full Name',
        'Email Address',
        'Phone',
        'Company / Website',
        'Subject / Route',
        'Details',
        'Newsletter Opt-In',
      ],
      [180, 140, 180, 240, 150, 190, 220, 320, 130]
    );
  }
  return sheet;
}

function getOrCreateComposerSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(COMPOSER_SHEET);
  if (!sheet) sheet = ss.insertSheet(COMPOSER_SHEET);

  if (sheet.getLastRow() === 0) {
    styleHeaderRow(sheet, ['Field', 'Value (Edit Column B Before Sending)'], [220, 540]);
    const defaults = [
      ['Email Subject Line', 'Darafort Cold-Chain Dispatch: Latest Industry Insights'],
      ['Header Eyebrow', 'DARAFORT NEWSLETTER'],
      ['Main Headline', 'Smarter Cold-Chain Infrastructure Across All 36 States'],
      [
        'Message Body (use blank lines for paragraphs)',
        'Hello,\n\nThank you for staying connected with Darafort Logistics. This month, we expanded real-time ±0.1°C IoT telemetry across our nationwide pharmaceutical and frozen-food corridors.\n\nWhether you are moving vaccines, fresh produce, or FMCG cargo, our dispatch desk is ready to support your supply chain.',
      ],
      ['CTA Button Text', 'Calculate Instant Haulage Rate'],
      ['CTA Button Link', 'https://darafort.com/booking-calculator'],
      ['Test Recipient Email', NOTIFY_EMAIL],
    ];
    sheet.getRange(2, 1, defaults.length, 2).setValues(defaults);
    sheet.getRange(2, 1, defaults.length, 1).setFontWeight('bold').setBackground('#F1F5F9');
    sheet.getRange(2, 2, defaults.length, 1).setWrap(true);
  }
  return sheet;
}

/**
 * Adds an email to `Subscribers` if not already present (case-insensitive).
 * Returns `{ duplicate: boolean }`.
 */
function upsertSubscriber(sheet, record) {
  const lastRow = sheet.getLastRow();

  if (lastRow > 1) {
    const existing = sheet
      .getRange(2, 2, lastRow - 1, 1)
      .getValues()
      .flat()
      .map(function (v) {
        return String(v).trim().toLowerCase();
      });

    const idx = existing.indexOf(record.email);
    if (idx !== -1) {
      return { duplicate: true };
    }
  }

  sheet.appendRow([
    record.watTimestamp,
    record.email,
    record.name || '',
    record.company || '',
    record.source || 'Footer',
    record.pagePath || '/',
    'Subscribed',
    '',
  ]);

  return { duplicate: false };
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ success: false, message: 'Empty request payload.' });
    }

    const data = JSON.parse(e.postData.contents);
    const action = String(data.action || 'newsletter').trim();
    const email = String(data.email || '').trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return jsonResponse({ success: false, message: 'Invalid email address.' });
    }

    const watTimestamp = Utilities.formatDate(
      new Date(),
      'Africa/Lagos',
      'yyyy-MM-dd HH:mm:ss'
    );

    const subscribersSheet = getOrCreateSubscribersSheet();
    let duplicate = false;

    if (action === 'lead') {
      const leadsSheet = getOrCreateLeadsSheet();
      const optIn = data.newsletterOptIn !== false;

      leadsSheet.appendRow([
        watTimestamp,
        String(data.inquiryType || 'General Inquiry'),
        String(data.name || ''),
        email,
        String(data.phone || ''),
        String(data.company || ''),
        String(data.subject || ''),
        String(data.details || ''),
        optIn ? 'Yes' : 'No',
      ]);

      if (optIn) {
        const subRes = upsertSubscriber(subscribersSheet, {
          watTimestamp: watTimestamp,
          email: email,
          name: String(data.name || ''),
          company: String(data.company || ''),
          source: String(data.source || data.inquiryType || 'Lead Form'),
          pagePath: String(data.pagePath || '/'),
        });
        duplicate = subRes.duplicate;
      }

      if (NOTIFY_EMAIL) {
        MailApp.sendEmail({
          to: NOTIFY_EMAIL,
          replyTo: email,
          subject:
            '[Darafort ' +
            (data.inquiryType || 'Lead') +
            '] ' +
            (data.name || email) +
            (data.subject ? ' — ' + data.subject : ''),
          body:
            'New submission received on Darafort Website:\n\n' +
            'Type: ' + (data.inquiryType || 'Lead') + '\n' +
            'Name: ' + (data.name || 'N/A') + '\n' +
            'Email: ' + email + '\n' +
            'Phone: ' + (data.phone || 'N/A') + '\n' +
            'Company / Website: ' + (data.company || 'N/A') + '\n' +
            'Subject / Route: ' + (data.subject || 'N/A') + '\n' +
            'Newsletter Opt-In: ' + (optIn ? 'Yes' : 'No') + '\n\n' +
            'Details:\n' + (data.details || 'None') + '\n\n' +
            'Time (WAT): ' + watTimestamp,
        });
      }
    } else {
      const subRes = upsertSubscriber(subscribersSheet, {
        watTimestamp: watTimestamp,
        email: email,
        name: String(data.name || ''),
        company: String(data.company || ''),
        source: String(data.source || 'Footer'),
        pagePath: String(data.pagePath || '/'),
      });
      duplicate = subRes.duplicate;
    }

    return jsonResponse({
      success: true,
      duplicate: duplicate,
      message: duplicate ? 'Already subscribed.' : 'Saved successfully.',
    });
  } catch (err) {
    return jsonResponse({
      success: false,
      message: err && err.message ? err.message : 'Server error while saving.',
    });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return jsonResponse({
    success: true,
    service: 'Darafort Google Sheets Serverless Hub',
    status: 'ready',
  });
}

/**
 * Builds the branded Darafort HTML email from `Newsletter Composer`.
 */
function buildNewsletterContent() {
  const composer = getOrCreateComposerSheet();
  const vals = composer.getRange(2, 2, 7, 1).getValues().flat();

  const subject = String(vals[0] || '').trim();
  const eyebrow = String(vals[1] || 'DARAFORT NEWSLETTER').trim();
  const headline = String(vals[2] || '').trim();
  const rawBody = String(vals[3] || '').trim();
  const ctaText = String(vals[4] || '').trim();
  const ctaUrl = String(vals[5] || '').trim();
  const testEmail = String(vals[6] || '').trim();

  const paragraphsHtml = rawBody
    .split(/\n\s*\n/)
    .map(function (p) {
      return (
        '<p style="margin:0 0 16px 0;font-size:15px;line-height:1.65;color:#334155;">' +
        p.replace(/\n/g, '<br/>') +
        '</p>'
      );
    })
    .join('');

  const ctaHtml =
    ctaText && ctaUrl
      ? '<div style="margin:28px 0 8px 0;">' +
        '<a href="' +
        ctaUrl +
        '" style="display:inline-block;padding:13px 28px;background-color:#0056B8;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;border-radius:999px;">' +
        ctaText +
        '</a></div>'
      : '';

  const htmlBody =
    '<div style="background-color:#F8FAFC;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;">' +
    '<div style="max-width:600px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">' +
    '<div style="background-color:#0056B8;padding:28px 32px;color:#FFFFFF;">' +
    '<p style="margin:0 0 8px 0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#BFDBFE;font-weight:700;">' +
    eyebrow +
    '</p>' +
    '<h1 style="margin:0;font-size:24px;line-height:1.3;font-weight:800;color:#FFFFFF;">' +
    headline +
    '</h1>' +
    '</div>' +
    '<div style="padding:32px;">' +
    paragraphsHtml +
    ctaHtml +
    '</div>' +
    '<div style="padding:20px 32px;background:#F1F5F9;color:#64748B;font-size:12px;line-height:1.5;">' +
    '<strong>Darafort Logistics</strong> • 3 Kudirat Abiola Way, Oregun, Lagos<br/>' +
    'You are receiving this email because you subscribed or inquired at darafort.com.' +
    '</div>' +
    '</div></div>';

  return {
    subject: subject,
    rawBody: rawBody,
    htmlBody: htmlBody,
    testEmail: testEmail,
  };
}

function sendTestNewsletter() {
  const ui = SpreadsheetApp.getUi();
  const content = buildNewsletterContent();

  if (!content.testEmail) {
    ui.alert('Please enter a Test Recipient Email in Row 8 of "Newsletter Composer".');
    return;
  }

  MailApp.sendEmail({
    to: content.testEmail,
    name: SENDER_NAME,
    subject: '[TEST] ' + content.subject,
    body: content.rawBody,
    htmlBody: content.htmlBody,
  });

  ui.alert('Test newsletter sent to ' + content.testEmail + '!');
}

function sendNewsletterToAll() {
  const ui = SpreadsheetApp.getUi();
  const sheet = getOrCreateSubscribersSheet();
  const lastRow = sheet.getLastRow();

  if (lastRow <= 1) {
    ui.alert('No subscribers found in the "Subscribers" tab yet.');
    return;
  }

  const content = buildNewsletterContent();
  const rows = sheet.getRange(2, 1, lastRow - 1, 8).getValues();
  const activeIndices = [];

  for (var i = 0; i < rows.length; i++) {
    const email = String(rows[i][1] || '').trim();
    const status = String(rows[i][6] || 'Subscribed').trim().toLowerCase();
    if (email && status === 'subscribed') {
      activeIndices.push({ rowNumber: i + 2, email: email });
    }
  }

  if (activeIndices.length === 0) {
    ui.alert('No active subscribers with Status = "Subscribed".');
    return;
  }

  const confirm = ui.alert(
    'Confirm Newsletter Broadcast',
    'Send "' + content.subject + '" to ' + activeIndices.length + ' active subscriber(s)?',
    ui.ButtonSet.YES_NO
  );
  if (confirm !== ui.Button.YES) return;

  const sentStamp = Utilities.formatDate(new Date(), 'Africa/Lagos', 'yyyy-MM-dd HH:mm');
  let sentCount = 0;

  for (var j = 0; j < activeIndices.length; j++) {
    const target = activeIndices[j];
    MailApp.sendEmail({
      to: target.email,
      name: SENDER_NAME,
      subject: content.subject,
      body: content.rawBody,
      htmlBody: content.htmlBody,
    });
    sheet.getRange(target.rowNumber, 8).setValue(sentStamp);
    sentCount++;
  }

  ui.alert('Success! Newsletter sent to ' + sentCount + ' subscriber(s).');
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
