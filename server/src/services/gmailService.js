const { google } = require('googleapis');
const config = require('../config/env');
const GmailConnection = require('../models/GmailConnection');
const User = require('../models/User');

// Initial sample emails for Demo/Offline store
const INITIAL_DEMO_EMAILS = [
  {
    id: 'msg-101',
    threadId: 'thread-101',
    from: { name: 'Sarah Jenkins', email: 'sarah.jenkins@techcorp.io' },
    to: [{ name: 'Aaron Bennyhin', email: 'aaron@example.com' }],
    cc: [],
    bcc: [],
    subject: 'Q3 Product Roadmap Review & Deadline Confirmation',
    snippet: 'Hi Aaron, following up on our quarterly planning session yesterday. We need your finalized input on the API milestones by this Friday at 4 PM...',
    body: `Hi Aaron,

Following up on our quarterly planning session yesterday. We need your finalized input on the API milestones and the database migration plan by this Friday at 4:00 PM EST.

Key items to cover in your update:
1. Status of Google OAuth & Gmail API integration
2. Gemini 2.0 AI summarization prompt tuning
3. Performance benchmarks for MongoDB Atlas connection pool
4. Final sign-off on the security audit checklist

Please review the attached timeline document and let me know if you foresee any blocking dependencies. If we need a sync call, I have availability tomorrow afternoon between 2:00 PM and 3:30 PM.

Thanks and best regards,
Sarah Jenkins
Lead Technical Program Manager | TechCorp`,
    date: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    isRead: false,
    isStarred: true,
    labels: ['INBOX', 'STARRED', 'IMPORTANT'],
    attachments: [
      { filename: 'Q3_Roadmap_Final_Draft.pdf', size: '2.4 MB', type: 'application/pdf' }
    ],
    thread: [
      {
        id: 'msg-101',
        from: { name: 'Sarah Jenkins', email: 'sarah.jenkins@techcorp.io' },
        to: [{ name: 'Aaron Bennyhin', email: 'aaron@example.com' }],
        subject: 'Q3 Product Roadmap Review & Deadline Confirmation',
        date: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
        body: `Hi Aaron,

Following up on our quarterly planning session yesterday. We need your finalized input on the API milestones and the database migration plan by this Friday at 4:00 PM EST.

Key items to cover in your update:
1. Status of Google OAuth & Gmail API integration
2. Gemini 2.0 AI summarization prompt tuning
3. Performance benchmarks for MongoDB Atlas connection pool
4. Final sign-off on the security audit checklist

Please review the attached timeline document and let me know if you foresee any blocking dependencies. If we need a sync call, I have availability tomorrow afternoon between 2:00 PM and 3:30 PM.

Thanks and best regards,
Sarah Jenkins
Lead Technical Program Manager | TechCorp`
      }
    ]
  },
  {
    id: 'msg-102',
    threadId: 'thread-102',
    from: { name: 'DevOps Alerts', email: 'no-reply@cloudmonitor.net' },
    to: [{ name: 'Aaron Bennyhin', email: 'aaron@example.com' }],
    cc: [],
    bcc: [],
    subject: '[RESOLVED] MongoDB Atlas Connection Spike Alert (us-east-1)',
    snippet: 'The alert condition "High Connection Count > 85%" triggered at 11:20 UTC has returned to NORMAL (currently 24% load)...',
    body: `Hello Team,

Alert Notification:
• Resource: Cluster-Prod-Primary (MongoDB Atlas M10)
• Region: us-east-1
• Trigger Time: 11:20:00 UTC
• Resolved Time: 11:42:15 UTC
• Peak Connections: 482 / 500 max

Root Cause Summary:
A temporary burst of background batch sync requests caused a brief connection saturation. Automated connection pooling logic has re-stabilized the cluster. No data loss or dropped transactions were recorded.

Action Required:
No immediate action required. Please verify long-running queries in the Atlas Performance Advisor if elevated latency is observed.

CloudMonitor Automated Infrastructure Bot`,
    date: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    isRead: true,
    isStarred: false,
    labels: ['INBOX'],
    attachments: [],
    thread: [
      {
        id: 'msg-102',
        from: { name: 'DevOps Alerts', email: 'no-reply@cloudmonitor.net' },
        to: [{ name: 'Aaron Bennyhin', email: 'aaron@example.com' }],
        subject: '[RESOLVED] MongoDB Atlas Connection Spike Alert (us-east-1)',
        date: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
        body: `Hello Team,

Alert Notification:
• Resource: Cluster-Prod-Primary (MongoDB Atlas M10)
• Region: us-east-1
• Trigger Time: 11:20:00 UTC
• Resolved Time: 11:42:15 UTC
• Peak Connections: 482 / 500 max

Root Cause Summary:
A temporary burst of background batch sync requests caused a brief connection saturation. Automated connection pooling logic has re-stabilized the cluster. No data loss or dropped transactions were recorded.

Action Required:
No immediate action required. Please verify long-running queries in the Atlas Performance Advisor if elevated latency is observed.

CloudMonitor Automated Infrastructure Bot`
      }
    ]
  },
  {
    id: 'msg-103',
    threadId: 'thread-103',
    from: { name: 'David Chen', email: 'david.chen@designstudio.co' },
    to: [{ name: 'Aaron Bennyhin', email: 'aaron@example.com' }],
    cc: [],
    bcc: [],
    subject: 'New UI/UX Mockups for Email Assistant Dashboard',
    snippet: 'Hey Aaron, we finished the high-fidelity Figma prototypes for the email dashboard! Take a look at the AI summary expandable panel...',
    body: `Hey Aaron,

We just finalized the high-fidelity Figma components for the Intelligent Email Assistant web app!

Key highlights of the new design:
1. Glassmorphic dark/light navigation bar with active Gmail sync indicator
2. Color-coded folder badges with real-time unread badges
3. AI Summary drawer with 1-click bullet point extraction
4. Interactive AI Reply Composer with customizable tone presets (Professional, Friendly, Concise, Urgent)

Figma Link: https://figma.com/file/email-assistant-ui-v2
Passcode: assistant2026

Could you let me know if the component layout works well with your Tailwind CSS setup? Looking forward to seeing the live frontend!

Cheers,
David Chen
Senior Product Designer`,
    date: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    isRead: false,
    isStarred: true,
    labels: ['INBOX', 'STARRED'],
    attachments: [
      { filename: 'Dashboard_Design_Preview.png', size: '1.8 MB', type: 'image/png' }
    ],
    thread: [
      {
        id: 'msg-103',
        from: { name: 'David Chen', email: 'david.chen@designstudio.co' },
        to: [{ name: 'Aaron Bennyhin', email: 'aaron@example.com' }],
        subject: 'New UI/UX Mockups for Email Assistant Dashboard',
        date: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
        body: `Hey Aaron,

We just finalized the high-fidelity Figma components for the Intelligent Email Assistant web app!

Key highlights of the new design:
1. Glassmorphic dark/light navigation bar with active Gmail sync indicator
2. Color-coded folder badges with real-time unread badges
3. AI Summary drawer with 1-click bullet point extraction
4. Interactive AI Reply Composer with customizable tone presets (Professional, Friendly, Concise, Urgent)

Figma Link: https://figma.com/file/email-assistant-ui-v2
Passcode: assistant2026

Could you let me know if the component layout works well with your Tailwind CSS setup? Looking forward to seeing the live frontend!

Cheers,
David Chen
Senior Product Designer`
      }
    ]
  },
  {
    id: 'msg-104',
    threadId: 'thread-104',
    from: { name: 'Alex Rivera', email: 'alex.rivera@partnerhub.org' },
    to: [{ name: 'Aaron Bennyhin', email: 'aaron@example.com' }],
    cc: [],
    bcc: [],
    subject: 'Contract Renewal & Partnership Agreement 2026-2027',
    snippet: 'Good morning Aaron, I am pleased to share the finalized partnership renewal agreement for the upcoming fiscal year. Please review section 4...',
    body: `Good morning Aaron,

I hope you are having a productive week.

Attached is the updated Service Level Agreement (SLA) and partnership terms for 2026–2027. All agreed amendments regarding data privacy, OAuth token isolation, and Gemini API rate-limiting protections have been incorporated into Section 4.2.

Please sign and return the document by next Tuesday, September 2nd, so we can initiate the joint press release.

If you have any questions regarding the liability clause or payment schedules, please let me know and we can schedule a quick call.

Best regards,
Alex Rivera
Director of Strategic Partnerships | PartnerHub`,
    date: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
    isRead: true,
    isStarred: false,
    labels: ['INBOX'],
    attachments: [
      { filename: 'Partnership_Agreement_2026.pdf', size: '3.1 MB', type: 'application/pdf' }
    ],
    thread: [
      {
        id: 'msg-104',
        from: { name: 'Alex Rivera', email: 'alex.rivera@partnerhub.org' },
        to: [{ name: 'Aaron Bennyhin', email: 'aaron@example.com' }],
        subject: 'Contract Renewal & Partnership Agreement 2026-2027',
        date: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
        body: `Good morning Aaron,

I hope you are having a productive week.

Attached is the updated Service Level Agreement (SLA) and partnership terms for 2026–2027. All agreed amendments regarding data privacy, OAuth token isolation, and Gemini API rate-limiting protections have been incorporated into Section 4.2.

Please sign and return the document by next Tuesday, September 2nd, so we can initiate the joint press release.

If you have any questions regarding the liability clause or payment schedules, please let me know and we can schedule a quick call.

Best regards,
Alex Rivera
Director of Strategic Partnerships | PartnerHub`
      }
    ]
  },
  {
    id: 'msg-105',
    threadId: 'thread-105',
    from: { name: 'Aaron Bennyhin', email: 'aaron@example.com' },
    to: [{ name: 'Elena Rostova', email: 'elena@enterprise.com' }],
    cc: [],
    bcc: [],
    subject: 'Proposal Sent: AI-Powered Email Orchestration',
    snippet: 'Hi Elena, as discussed on our call, please find attached the detailed project architecture and integration guide for your engineering team...',
    body: `Hi Elena,

As discussed on our call, please find attached the detailed project architecture and integration guide for your engineering team.

We look forward to collaborating on streamlining your team's email triage workflow with Google Gemini AI.

Best,
Aaron Bennyhin`,
    date: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    isRead: true,
    isStarred: false,
    labels: ['SENT'],
    attachments: [],
    thread: [
      {
        id: 'msg-105',
        from: { name: 'Aaron Bennyhin', email: 'aaron@example.com' },
        to: [{ name: 'Elena Rostova', email: 'elena@enterprise.com' }],
        subject: 'Proposal Sent: AI-Powered Email Orchestration',
        date: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
        body: `Hi Elena,

As discussed on our call, please find attached the detailed project architecture and integration guide for your engineering team.

We look forward to collaborating on streamlining your team's email triage workflow with Google Gemini AI.

Best,
Aaron Bennyhin`
      }
    ]
  }
];

// Per-user mock email storage for demo/fallback mode
const mockStoreByUser = new Map();

function getOrCreateUserMockStore(userIdStr) {
  if (!mockStoreByUser.has(userIdStr)) {
    // Clone initial demo emails
    mockStoreByUser.set(userIdStr, JSON.parse(JSON.stringify(INITIAL_DEMO_EMAILS)));
  }
  return mockStoreByUser.get(userIdStr);
}

class GmailService {
  /**
   * Helper to create Google OAuth2 Client
   */
  createOAuth2Client() {
    return new google.auth.OAuth2(
      config.GOOGLE_CLIENT_ID,
      config.GOOGLE_CLIENT_SECRET,
      config.GOOGLE_REDIRECT_URI
    );
  }

  /**
   * Generate Google OAuth authorization URL with required Gmail scopes
   */
  getAuthUrl(state = '') {
    const oauth2Client = this.createOAuth2Client();
    const scopes = [
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/gmail.modify',
      'https://www.googleapis.com/auth/gmail.send',
      'https://www.googleapis.com/auth/gmail.compose'
    ];

    return oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: scopes,
      state
    });
  }

  /**
   * Exchange code for tokens
   */
  async exchangeCodeForTokens(code) {
    const oauth2Client = this.createOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Fetch user info from Google
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const userInfo = await oauth2.userinfo.get();

    return {
      tokens,
      googleUser: userInfo.data
    };
  }

  /**
   * Get an authenticated Gmail API client for a user
   */
  async getGmailClientForUser(userId) {
    const connection = await GmailConnection.findOne({ userId });
    if (!connection || !connection.accessToken) {
      return null;
    }

    const oauth2Client = this.createOAuth2Client();
    oauth2Client.setCredentials({
      access_token: connection.accessToken,
      refresh_token: connection.refreshToken,
      expiry_date: connection.expiryDate ? new Date(connection.expiryDate).getTime() : undefined
    });

    // Handle token refresh automatically
    oauth2Client.on('tokens', async (newTokens) => {
      try {
        if (newTokens.access_token) {
          connection.accessToken = newTokens.access_token;
        }
        if (newTokens.refresh_token) {
          connection.refreshToken = newTokens.refresh_token;
        }
        if (newTokens.expiry_date) {
          connection.expiryDate = new Date(newTokens.expiry_date);
        }
        await connection.save();
        console.log(`🔄 Refreshed Gmail OAuth token for user ${userId}`);
      } catch (err) {
        console.error('Error persisting refreshed tokens:', err.message);
      }
    });

    return google.gmail({ version: 'v1', auth: oauth2Client });
  }

  /**
   * Helper: Parse RFC2822 or Gmail message payload
   */
  _parseGmailMessage(message) {
    const headers = message.payload?.headers || [];
    const getHeader = (name) => {
      const h = headers.find((item) => item.name.toLowerCase() === name.toLowerCase());
      return h ? h.value : '';
    };

    const fromRaw = getHeader('From');
    const toRaw = getHeader('To');
    const subject = getHeader('Subject') || '(No Subject)';
    const dateRaw = getHeader('Date') || new Date(Number(message.internalDate) || Date.now()).toISOString();

    // Parse From name and email
    let fromName = fromRaw;
    let fromEmail = fromRaw;
    const matchFrom = fromRaw.match(/(.*)<(.*)>/);
    if (matchFrom) {
      fromName = matchFrom[1].trim().replace(/^["']|["']$/g, '');
      fromEmail = matchFrom[2].trim();
    }

    // Parse body text
    let body = '';
    const extractBody = (part) => {
      if (!part) return;
      if (part.mimeType === 'text/plain' && part.body?.data) {
        body += Buffer.from(part.body.data, 'base64').toString('utf8');
      } else if (part.mimeType === 'text/html' && !body && part.body?.data) {
        body += Buffer.from(part.body.data, 'base64').toString('utf8');
      }
      if (part.parts && part.parts.length > 0) {
        part.parts.forEach(extractBody);
      }
    };
    extractBody(message.payload);
    if (!body && message.snippet) {
      body = message.snippet;
    }

    const labelIds = message.labelIds || [];
    const isRead = !labelIds.includes('UNREAD');
    const isStarred = labelIds.includes('STARRED');

    return {
      id: message.id,
      threadId: message.threadId,
      from: { name: fromName || fromEmail, email: fromEmail },
      to: [{ name: toRaw, email: toRaw }],
      subject,
      snippet: message.snippet || body.substring(0, 120),
      body,
      date: new Date(dateRaw).toISOString(),
      isRead,
      isStarred,
      labels: labelIds,
      attachments: []
    };
  }

  /**
   * 1. Get Emails (Inbox, Starred, Sent, Drafts, Archived, Trash)
   */
  async getInboxEmails(userId, { folder = 'INBOX', query = '', pageToken = null, maxResults = 25 } = {}) {
    const gmail = await this.getGmailClientForUser(userId);

    // If real Gmail client is connected, call Gmail API
    if (gmail) {
      try {
        let labelIds = [];
        let q = query || '';

        const upperFolder = folder.toUpperCase();
        if (upperFolder === 'INBOX') labelIds = ['INBOX'];
        else if (upperFolder === 'STARRED') labelIds = ['STARRED'];
        else if (upperFolder === 'SENT') labelIds = ['SENT'];
        else if (upperFolder === 'DRAFT' || upperFolder === 'DRAFTS') labelIds = ['DRAFT'];
        else if (upperFolder === 'TRASH') labelIds = ['TRASH'];
        else if (upperFolder === 'ARCHIVE' || upperFolder === 'ARCHIVED') {
          // Archived in Gmail is not in INBOX and not in TRASH
          q = `${q ? q + ' ' : ''}-in:inbox -in:trash -in:draft -in:spam`;
        }

        const listParams = {
          userId: 'me',
          maxResults: Number(maxResults),
          pageToken: pageToken || undefined
        };
        if (labelIds.length > 0) listParams.labelIds = labelIds;
        if (q) listParams.q = q;

        const res = await gmail.users.messages.list(listParams);
        const messages = res.data.messages || [];

        // Fetch details for each message
        const detailedEmails = await Promise.all(
          messages.map(async (m) => {
            try {
              const fullMsg = await gmail.users.messages.get({
                userId: 'me',
                id: m.id,
                format: 'full'
              });
              return this._parseGmailMessage(fullMsg.data);
            } catch (err) {
              console.error(`Error fetching message ${m.id}:`, err.message);
              return null;
            }
          })
        );

        return {
          emails: detailedEmails.filter(Boolean),
          nextPageToken: res.data.nextPageToken || null,
          resultSizeEstimate: res.data.resultSizeEstimate || detailedEmails.length
        };
      } catch (err) {
        console.error('Gmail API list error:', err.message);
        throw err;
      }
    }

    // Fallback: Demo / Offline store
    const store = getOrCreateUserMockStore(String(userId));
    let filtered = [...store];

    const folderUpper = (folder || 'INBOX').toUpperCase();
    if (folderUpper === 'INBOX') {
      filtered = filtered.filter((e) => e.labels.includes('INBOX') && !e.labels.includes('TRASH'));
    } else if (folderUpper === 'STARRED') {
      filtered = filtered.filter((e) => e.isStarred && !e.labels.includes('TRASH'));
    } else if (folderUpper === 'SENT') {
      filtered = filtered.filter((e) => e.labels.includes('SENT') && !e.labels.includes('TRASH'));
    } else if (folderUpper === 'DRAFTS' || folderUpper === 'DRAFT') {
      filtered = filtered.filter((e) => e.labels.includes('DRAFT') && !e.labels.includes('TRASH'));
    } else if (folderUpper === 'ARCHIVED' || folderUpper === 'ARCHIVE') {
      filtered = filtered.filter((e) => !e.labels.includes('INBOX') && !e.labels.includes('TRASH'));
    } else if (folderUpper === 'TRASH') {
      filtered = filtered.filter((e) => e.labels.includes('TRASH'));
    }

    if (query && query.trim()) {
      const q = query.toLowerCase().trim();
      filtered = filtered.filter((e) => {
        return (
          e.subject.toLowerCase().includes(q) ||
          e.snippet.toLowerCase().includes(q) ||
          e.body.toLowerCase().includes(q) ||
          e.from.name.toLowerCase().includes(q) ||
          e.from.email.toLowerCase().includes(q)
        );
      });
    }

    // Sort newest first
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    return {
      emails: filtered,
      nextPageToken: null,
      resultSizeEstimate: filtered.length,
      isDemoMode: true
    };
  }

  /**
   * 2. Get Email By ID (including thread messages)
   */
  async getEmailById(userId, emailId) {
    const gmail = await this.getGmailClientForUser(userId);

    if (gmail) {
      try {
        const res = await gmail.users.messages.get({
          userId: 'me',
          id: emailId,
          format: 'full'
        });
        const parsed = this._parseGmailMessage(res.data);

        // Fetch entire thread if threadId is available
        let threadMessages = [parsed];
        if (parsed.threadId) {
          try {
            const threadRes = await gmail.users.threads.get({
              userId: 'me',
              id: parsed.threadId,
              format: 'full'
            });
            if (threadRes.data.messages) {
              threadMessages = threadRes.data.messages.map((m) => this._parseGmailMessage(m));
            }
          } catch (threadErr) {
            console.error('Error fetching thread:', threadErr.message);
          }
        }

        parsed.thread = threadMessages;
        return parsed;
      } catch (err) {
        console.error(`Gmail getEmailById error:`, err.message);
        throw err;
      }
    }

    // Fallback: Mock Store
    const store = getOrCreateUserMockStore(String(userId));
    const email = store.find((e) => e.id === emailId);
    if (!email) {
      throw new Error(`Email with id '${emailId}' not found.`);
    }
    return email;
  }

  /**
   * 3. Search Emails
   */
  async searchEmails(userId, query) {
    return this.getInboxEmails(userId, { folder: 'ALL', query });
  }

  /**
   * 4. Mark As Read
   */
  async markAsRead(userId, emailId) {
    const gmail = await this.getGmailClientForUser(userId);

    if (gmail) {
      await gmail.users.messages.modify({
        userId: 'me',
        id: emailId,
        requestBody: {
          removeLabelIds: ['UNREAD']
        }
      });
      return { success: true, emailId, isRead: true };
    }

    // Mock store
    const store = getOrCreateUserMockStore(String(userId));
    const email = store.find((e) => e.id === emailId);
    if (email) {
      email.isRead = true;
      email.labels = email.labels.filter((l) => l !== 'UNREAD');
    }
    return { success: true, emailId, isRead: true };
  }

  /**
   * 5. Mark As Unread
   */
  async markAsUnread(userId, emailId) {
    const gmail = await this.getGmailClientForUser(userId);

    if (gmail) {
      await gmail.users.messages.modify({
        userId: 'me',
        id: emailId,
        requestBody: {
          addLabelIds: ['UNREAD']
        }
      });
      return { success: true, emailId, isRead: false };
    }

    // Mock store
    const store = getOrCreateUserMockStore(String(userId));
    const email = store.find((e) => e.id === emailId);
    if (email) {
      email.isRead = false;
      if (!email.labels.includes('UNREAD')) email.labels.push('UNREAD');
    }
    return { success: true, emailId, isRead: false };
  }

  /**
   * 6. Star / Unstar Email
   */
  async starEmail(userId, emailId, isStarred = true) {
    const gmail = await this.getGmailClientForUser(userId);

    if (gmail) {
      await gmail.users.messages.modify({
        userId: 'me',
        id: emailId,
        requestBody: isStarred
          ? { addLabelIds: ['STARRED'] }
          : { removeLabelIds: ['STARRED'] }
      });
      return { success: true, emailId, isStarred };
    }

    // Mock store
    const store = getOrCreateUserMockStore(String(userId));
    const email = store.find((e) => e.id === emailId);
    if (email) {
      email.isStarred = Boolean(isStarred);
      if (isStarred && !email.labels.includes('STARRED')) {
        email.labels.push('STARRED');
      } else if (!isStarred) {
        email.labels = email.labels.filter((l) => l !== 'STARRED');
      }
    }
    return { success: true, emailId, isStarred: Boolean(isStarred) };
  }

  /**
   * 7. Archive Email
   */
  async archiveEmail(userId, emailId) {
    const gmail = await this.getGmailClientForUser(userId);

    if (gmail) {
      await gmail.users.messages.modify({
        userId: 'me',
        id: emailId,
        requestBody: {
          removeLabelIds: ['INBOX']
        }
      });
      return { success: true, emailId, isArchived: true };
    }

    // Mock store
    const store = getOrCreateUserMockStore(String(userId));
    const email = store.find((e) => e.id === emailId);
    if (email) {
      email.labels = email.labels.filter((l) => l !== 'INBOX');
    }
    return { success: true, emailId, isArchived: true };
  }

  /**
   * 8. Delete / Move to Trash
   */
  async deleteEmail(userId, emailId) {
    const gmail = await this.getGmailClientForUser(userId);

    if (gmail) {
      await gmail.users.messages.trash({
        userId: 'me',
        id: emailId
      });
      return { success: true, emailId, isDeleted: true };
    }

    // Mock store
    const store = getOrCreateUserMockStore(String(userId));
    const email = store.find((e) => e.id === emailId);
    if (email) {
      email.labels = email.labels.filter((l) => l !== 'INBOX' && l !== 'STARRED');
      if (!email.labels.includes('TRASH')) email.labels.push('TRASH');
    }
    return { success: true, emailId, isDeleted: true };
  }

  /**
   * Helper: Build raw RFC 2822 base64url encoded message
   */
  _buildRawMessage({ to, from, cc, bcc, subject, message, inReplyTo, references, threadId }) {
    const lines = [];
    if (from) lines.push(`From: ${from}`);
    if (to) lines.push(`To: ${Array.isArray(to) ? to.join(', ') : to}`);
    if (cc) lines.push(`Cc: ${Array.isArray(cc) ? cc.join(', ') : cc}`);
    if (bcc) lines.push(`Bcc: ${Array.isArray(bcc) ? bcc.join(', ') : bcc}`);
    lines.push(`Subject: =?utf-8?B?${Buffer.from(subject || '').toString('base64')}?=`);
    lines.push('MIME-Version: 1.0');
    lines.push('Content-Type: text/plain; charset=UTF-8');
    lines.push('Content-Transfer-Encoding: 8bit');

    if (inReplyTo) lines.push(`In-Reply-To: ${inReplyTo}`);
    if (references) lines.push(`References: ${references}`);

    lines.push('');
    lines.push(message || '');

    const rawString = lines.join('\r\n');
    return Buffer.from(rawString)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  /**
   * 9. Send New Email
   */
  async sendEmail(userId, { to, cc, bcc, subject, message }) {
    const user = await User.findById(userId);
    const fromEmail = user ? `"${user.name}" <${user.email}>` : '';

    const gmail = await this.getGmailClientForUser(userId);

    if (gmail) {
      const raw = this._buildRawMessage({ to, from: fromEmail, cc, bcc, subject, message });
      const res = await gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw
        }
      });
      return {
        success: true,
        messageId: res.data.id,
        threadId: res.data.threadId
      };
    }

    // Mock store
    const store = getOrCreateUserMockStore(String(userId));
    const newId = `msg-${Date.now()}`;
    const newThreadId = `thread-${Date.now()}`;
    const sentEmail = {
      id: newId,
      threadId: newThreadId,
      from: { name: user?.name || 'You', email: user?.email || 'you@example.com' },
      to: Array.isArray(to) ? to.map((t) => ({ name: t, email: t })) : [{ name: to, email: to }],
      cc: cc ? (Array.isArray(cc) ? cc : [cc]) : [],
      bcc: bcc ? (Array.isArray(bcc) ? bcc : [bcc]) : [],
      subject: subject || '(No Subject)',
      snippet: message ? message.substring(0, 120) : '',
      body: message,
      date: new Date().toISOString(),
      isRead: true,
      isStarred: false,
      labels: ['SENT'],
      attachments: [],
      thread: [
        {
          id: newId,
          from: { name: user?.name || 'You', email: user?.email || 'you@example.com' },
          to: Array.isArray(to) ? to.map((t) => ({ name: t, email: t })) : [{ name: to, email: to }],
          subject: subject || '(No Subject)',
          date: new Date().toISOString(),
          body: message
        }
      ]
    };

    store.unshift(sentEmail);
    return {
      success: true,
      messageId: newId,
      threadId: newThreadId,
      email: sentEmail
    };
  }

  /**
   * 10. Reply to Email
   */
  async replyToEmail(userId, emailId, { message, threadId }) {
    const user = await User.findById(userId);
    const fromEmail = user ? `"${user.name}" <${user.email}>` : '';

    const gmail = await this.getGmailClientForUser(userId);

    if (gmail) {
      // Get original email to extract recipient and subject
      const origMsg = await gmail.users.messages.get({ userId: 'me', id: emailId });
      const parsed = this._parseGmailMessage(origMsg.data);

      const replySubject = parsed.subject.startsWith('Re:') ? parsed.subject : `Re: ${parsed.subject}`;
      const toRecipient = parsed.from.email;

      const raw = this._buildRawMessage({
        to: toRecipient,
        from: fromEmail,
        subject: replySubject,
        message,
        inReplyTo: emailId,
        references: emailId
      });

      const res = await gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw,
          threadId: threadId || parsed.threadId
        }
      });

      return {
        success: true,
        messageId: res.data.id,
        threadId: res.data.threadId
      };
    }

    // Mock store
    const store = getOrCreateUserMockStore(String(userId));
    const target = store.find((e) => e.id === emailId);
    if (!target) throw new Error('Original email not found');

    const replyId = `reply-${Date.now()}`;
    const replySubject = target.subject.startsWith('Re:') ? target.subject : `Re: ${target.subject}`;
    
    const replyMessage = {
      id: replyId,
      from: { name: user?.name || 'You', email: user?.email || 'you@example.com' },
      to: [target.from],
      subject: replySubject,
      date: new Date().toISOString(),
      body: message
    };

    if (!target.thread) target.thread = [];
    target.thread.push(replyMessage);

    // Create a sent copy as well
    const sentRecord = {
      id: replyId,
      threadId: target.threadId,
      from: { name: user?.name || 'You', email: user?.email || 'you@example.com' },
      to: [target.from],
      subject: replySubject,
      snippet: message.substring(0, 120),
      body: message,
      date: new Date().toISOString(),
      isRead: true,
      isStarred: false,
      labels: ['SENT'],
      attachments: [],
      thread: target.thread
    };
    store.unshift(sentRecord);

    return {
      success: true,
      messageId: replyId,
      threadId: target.threadId,
      reply: replyMessage
    };
  }
}

module.exports = new GmailService();
