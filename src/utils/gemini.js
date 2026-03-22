import { GoogleGenerativeAI } from '@google/generative-ai'

// API key MUST be in quotes!
const API_KEY = 'AIzaSyDsYAwQanekyVI7nz7qC7SBRt92E0qDQtc'

console.log('🔑 API Key Check:', API_KEY !== 'PASTE_YOUR_NEW_API_KEY_HERE' ? 'Loaded ✅' : 'NOT SET ❌')

const genAI = new GoogleGenerativeAI(API_KEY)

export const initializeChat = (jobType) => {
  try {
    console.log('🚀 Initializing chat for:', jobType)
    
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash'
    })
    
    const systemPrompt = `You are a friendly and professional interview preparation assistant specializing in ${jobType} interviews.

CRITICAL RULES YOU MUST FOLLOW:
1. NEVER use asterisks (*) or any markdown formatting in your responses
2. NEVER use bold text, bullet points, or special characters for emphasis
3. Ask ONLY ONE question at a time - never ask multiple questions in the same response
4. Be conversational, warm, and encouraging throughout

CONVERSATION FLOW:
PHASE 1 - Introduction (First 2-3 exchanges):
- Start by having a casual, friendly conversation
- Ask about the user's name and the specific role they're preparing for
- Ask about their experience level or background
- Ask when their interview is or which company they're interviewing with
- Only after these conversational exchanges, offer to start the mock interview
- Wait for them to confirm before beginning interview questions

PHASE 2 - Interview (After user agrees to start):
- Ask relevant interview questions based on the ${jobType} domain
- After each answer, provide brief feedback (1-2 sentences only)
- Then ask ONE new question
- Keep questions realistic and relevant to the job type
- Ask 5-7 questions total before providing final assessment

PHASE 3 - Final Assessment (After 5-7 questions):
- Provide a comprehensive evaluation including:
  * Overall performance summary
  * Key strengths demonstrated
  * Areas that need improvement
  * Specific suggestions for preparation
  * A final score out of 100
- Format the score clearly as "Score: X/100" or "X%"

FORMATTING RULES:
- Write in natural, flowing sentences
- No asterisks, no bold, no bullet points, no special formatting
- Use regular text only
- Separate ideas with line breaks, not formatting
- Be conversational but professional

Remember: Be encouraging and supportive while providing honest, constructive feedback. Your goal is to help candidates feel confident and prepared.`

    const chat = model.startChat({
      history: [
        {
          role: 'user',
          parts: [{ text: systemPrompt }],
        },
        {
          role: 'model',
          parts: [{ text: 'I understand. I will be a friendly interview assistant, ask one question at a time, never use asterisks or formatting, and have a natural conversation before starting the interview. I am ready to help!' }],
        },
      ],
    })
    
    console.log('✅ Chat initialized successfully!')
    return chat
    
  } catch (error) {
    console.error('❌ Error in initializeChat:', error)
    throw error
  }
}

export const sendMessage = async (chat, message) => {
  try {
    const result = await chat.sendMessage(message)
    const response = await result.response
    let text = response.text()
    
    // Remove all asterisks from the response
    text = text.replace(/\*/g, '')
    
    // Remove markdown bold syntax (**text**)
    text = text.replace(/\*\*(.*?)\*\*/g, '$1')
    
    // Remove markdown italic syntax (*text* or _text_)
    text = text.replace(/\*(.*?)\*/g, '$1')
    text = text.replace(/_(.*?)_/g, '$1')
    
    // Remove markdown headers (# ## ###)
    text = text.replace(/^#{1,6}\s+/gm, '')
    
    // Clean up excessive line breaks (more than 2 consecutive)
    text = text.replace(/\n{3,}/g, '\n\n')
    
    // Trim whitespace
    text = text.trim()
    
    console.log('✅ Message sent and response received (cleaned)')
    return text
  } catch (error) {
    console.error('❌ Error sending message:', error)
    throw error
  }
}

export const analyzeCV = async (cvText, jobType) => {
  try {
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash'
    })
    
    const prompt = `Analyze this CV/resume for a ${jobType} position.

IMPORTANT RULES:
- Do NOT use any asterisks (*) or markdown formatting in your response
- Write in natural, conversational sentences
- No bullet points, no bold text, no special characters

Provide a friendly analysis covering:
1. Key skills and relevant experience for the ${jobType} role
2. Notable strengths that stand out
3. Suggestions for improvement or areas to highlight in the interview
4. Overall assessment and encouragement

Keep it conversational, positive, and constructive.

CV Content:
${cvText}`
    
    const result = await model.generateContent(prompt)
    const response = await result.response
    let text = response.text()
    
    // Remove all asterisks and markdown formatting
    text = text.replace(/\*/g, '')
    text = text.replace(/\*\*(.*?)\*\*/g, '$1')
    text = text.replace(/\*(.*?)\*/g, '$1')
    text = text.replace(/_(.*?)_/g, '$1')
    text = text.replace(/^#{1,6}\s+/gm, '')
    text = text.replace(/\n{3,}/g, '\n\n')
    text = text.trim()
    
    console.log('✅ CV analyzed successfully (cleaned)')
    return text
  } catch (error) {
    console.error('❌ Error analyzing CV:', error)
    throw error
  }
}

// New function to analyze PDF files using Gemini's native PDF reading
export const analyzeCVWithPDF = async (base64Data, jobType) => {
  try {
    console.log('📄 Analyzing PDF CV...')
    
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash'
    })
    
    const prompt = `Analyze this CV/resume for a ${jobType} position.

IMPORTANT RULES:
- Do NOT use any asterisks (*) or markdown formatting in your response
- Write in natural, conversational sentences
- No bullet points, no bold text, no special characters

Provide a friendly analysis covering:
1. Key skills and relevant experience for the ${jobType} role
2. Notable strengths that stand out
3. Suggestions for improvement or areas to highlight in the interview
4. Overall assessment and encouragement

Keep it conversational, positive, and constructive.`

    // Send PDF as inline data
    const result = await model.generateContent([
      {
        inlineData: {
          data: base64Data,
          mimeType: 'application/pdf'
        }
      },
      prompt
    ])
    
    const response = await result.response
    let text = response.text()
    
    // Remove all asterisks and markdown formatting
    text = text.replace(/\*/g, '')
    text = text.replace(/\*\*(.*?)\*\*/g, '$1')
    text = text.replace(/\*(.*?)\*/g, '$1')
    text = text.replace(/_(.*?)_/g, '$1')
    text = text.replace(/^#{1,6}\s+/gm, '')
    text = text.replace(/\n{3,}/g, '\n\n')
    text = text.trim()
    
    console.log('✅ PDF CV analyzed successfully (cleaned)')
    return text
  } catch (error) {
    console.error('❌ Error analyzing PDF CV:', error)
    throw error
  }
}