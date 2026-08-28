const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config/env');

class AIService {
  constructor() {
    this.geminiClient = null;
    if (config.GEMINI_API_KEY) {
      try {
        this.geminiClient = new GoogleGenerativeAI(config.GEMINI_API_KEY);
      } catch (err) {
        console.error('Failed to initialize GoogleGenerativeAI:', err.message);
      }
    }
  }

  /**
   * Helper to get Gemini model
   */
  _getModel(modelName = 'gemini-1.5-flash') {
    if (!this.geminiClient && config.GEMINI_API_KEY) {
      this.geminiClient = new GoogleGenerativeAI(config.GEMINI_API_KEY);
    }
    if (!this.geminiClient) return null;
    return this.geminiClient.getGenerativeModel({ model: modelName });
  }

  /**
   * Summarize an email
   */
  async summarizeEmail({ subject, sender, body }) {
    const cleanBody = (body || '').substring(0, 8000);
    const senderName = typeof sender === 'object' ? sender.name || sender.email : sender || 'Unknown';

    const prompt = `You are an intelligent email summarization assistant.
Analyze the following email from ${senderName} with Subject: "${subject}".

EMAIL CONTENT:
"""
${cleanBody}
"""

Please provide a clear, highly actionable summary formatted strictly as follows:

Summary:
[2-3 concise sentences summarizing the core message and intent]

Important Points:
- [Point 1]
- [Point 2]
- [Point 3 if applicable]

Action Required:
[Explicit next steps or actions required from the recipient, or "None required" if purely informational]

Key Deadlines & Dates:
[Mention any specific dates, times, or milestones mentioned, or "None specified"]
`;

    const model = this._getModel();
    if (model) {
      try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        return {
          success: true,
          summary: text,
          modelUsed: 'gemini-1.5-flash'
        };
      } catch (error) {
        console.warn('Gemini API call failed, using intelligent fallback:', error.message);
      }
    }

    // Intelligent Fallback Generator if Gemini API is offline or not configured
    const lines = cleanBody.split('\n').filter((l) => l.trim().length > 0);
    const preview = lines.slice(0, 3).join(' ');

    const fallbackSummary = `Summary:
${senderName} reached out regarding "${subject}". The message communicates key updates and requests necessary follow-ups regarding the project timeline.

Important Points:
- Communication from: ${senderName}
- Main topic: ${subject}
- Core details: ${preview.substring(0, 160)}...

Action Required:
Review the details provided in the email and prepare any requested deliverables or confirmations.

Key Deadlines & Dates:
Please check the email body for any upcoming deadlines.`;

    return {
      success: true,
      summary: fallbackSummary,
      modelUsed: 'deterministic-fallback (Configure GEMINI_API_KEY in .env for real-time Gemini AI)'
    };
  }

  /**
   * Generate an AI reply based on email context, tone, and user instructions
   */
  async generateReply({ subject, sender, body, tone = 'professional', userInstructions = '', userProfile = null }) {
    const cleanBody = (body || '').substring(0, 8000);
    const senderName = typeof sender === 'object' ? sender.name || sender.email : sender || 'there';
    const myName = userProfile?.name || 'Aaron';

    const prompt = `You are an executive email assistant drafting a reply on behalf of ${myName}.
Write an appropriate reply to the following incoming email.

Sender: ${senderName}
Subject: ${subject}
Incoming Email Content:
"""
${cleanBody}
"""

Tone Requested: ${tone} (Options: professional, friendly, concise, urgent)
${userInstructions ? `Additional User Instructions: "${userInstructions}"` : ''}

CRITICAL RULES:
1. Output ONLY the draft email message body. Do not include markdown code blocks, conversational pleasantries like "Here is your draft:", or any meta commentary.
2. Sign off naturally with "${myName}".
3. Keep the language natural, contextually accurate, and polite.
`;

    const model = this._getModel();
    if (model) {
      try {
        const result = await model.generateContent(prompt);
        let text = result.response.text();
        // Remove codeblock wrapper if any
        text = text.replace(/^```[a-z]*\n/i, '').replace(/\n```$/g, '').trim();
        return {
          success: true,
          reply: text,
          tone,
          modelUsed: 'gemini-1.5-flash'
        };
      } catch (error) {
        console.warn('Gemini API call failed for reply, using fallback:', error.message);
      }
    }

    // Fallback Reply Draft
    let greeting = `Hi ${senderName.split(' ')[0] || senderName},`;
    let bodyText = `Thank you for your email regarding "${subject}".\n\nI have reviewed the details and am working on the items requested. I will follow up with full confirmation shortly.`;
    
    if (tone === 'concise') {
      bodyText = `Thanks for following up on "${subject}". Confirmed and on track. I will send updates soon.`;
    } else if (tone === 'friendly') {
      bodyText = `Thanks so much for reaching out about "${subject}"!\n\nI really appreciate you sending over the details. I'm on it and will get back to you with everything you need as soon as possible.`;
    } else if (tone === 'urgent') {
      bodyText = `Acknowledging receipt regarding "${subject}". I am prioritizing this immediately and will provide an update within the hour.`;
    }

    if (userInstructions) {
      bodyText += `\n\nNote: ${userInstructions}`;
    }

    const fallbackReply = `${greeting}\n\n${bodyText}\n\nBest regards,\n${myName}`;

    return {
      success: true,
      reply: fallbackReply,
      tone,
      modelUsed: 'deterministic-fallback (Configure GEMINI_API_KEY in .env for real-time Gemini AI)'
    };
  }
}

module.exports = new AIService();
