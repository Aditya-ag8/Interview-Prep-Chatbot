import { useState, useEffect, useRef } from 'react'
import { Send, Mic, MicOff, Upload, Menu, X, MessageSquare, LogOut, Sparkles, Bot, User } from 'lucide-react'
import { initializeChat, sendMessage, analyzeCVWithPDF } from '../utils/gemini'

function Chatbot({ onLogout }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [chatHistory, setChatHistory] = useState([])
  const [currentChatId, setCurrentChatId] = useState(null)
  const [cvUploaded, setCvUploaded] = useState(false)
  const [cvText, setCvText] = useState('')
  const [score, setScore] = useState(null)
  const [showScore, setShowScore] = useState(false)
  const [interviewStarted, setInterviewStarted] = useState(false)

  const chatRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const chatInstanceRef = useRef(null)
  const jobType = localStorage.getItem('selectedJobType') || 'technical'

  useEffect(() => {
    const savedHistory = localStorage.getItem('chatHistory')
    if (savedHistory) {
      setChatHistory(JSON.parse(savedHistory))
    }

    initializeChatSession()
  }, [])

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight
    }
  }, [messages])

  const initializeChatSession = async () => {
    try {
      const chat = await initializeChat(jobType)
      chatInstanceRef.current = chat

      const welcomeMessage = `Hello! 👋 I'm your AI interview assistant for ${jobType} positions. 

I'm here to help you practice and prepare for your upcoming interview. Before we begin, I'd like to get to know you a bit better.

What's your name, and what specific role or position are you preparing for?`

      setMessages([{
        id: Date.now(),
        text: welcomeMessage,
        sender: 'bot',
        timestamp: new Date()
      }])
    } catch (error) {
      console.error('Error initializing chat:', error)
      setMessages([{
        id: Date.now(),
        text: 'Error initializing chat. Please check your API key.',
        sender: 'bot',
        timestamp: new Date()
      }])
    }
  }

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage = {
      id: Date.now(),
      text: input,
      sender: 'user',
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    const userInput = input
    setInput('')
    setIsLoading(true)

    try {
      let response

      if (!interviewStarted) {
        const contextPrompt = `You are a friendly and professional interview preparation assistant. 
The user said: "${userInput}"

Guidelines for your response:
- Never use asterisks (*) or markdown formatting in your response
- Be warm, encouraging, and conversational
- Ask ONE question at a time only
- If this is their first message, acknowledge their introduction warmly
- Ask about their experience level, the company they're interviewing with, or when their interview is
- After 2-3 conversational exchanges, offer to start the mock interview
- Do not start asking interview questions yet unless they explicitly ask to begin
- Keep responses concise and friendly

Respond naturally and conversationally.`

        response = await sendMessage(chatInstanceRef.current, contextPrompt)

        const lowerResponse = response.toLowerCase()
        const lowerInput = userInput.toLowerCase()
        if (lowerInput.includes('start') || lowerInput.includes('begin') || lowerInput.includes('ready') ||
          lowerResponse.includes('shall we begin') || lowerResponse.includes("let's start")) {
          setInterviewStarted(true)
        }
      } else {
        const interviewPrompt = `You are conducting a ${jobType} interview.
The candidate's response was: "${userInput}"

Guidelines for your response:
- Never use asterisks (*) or markdown formatting
- Ask ONLY ONE question at a time
- Provide brief feedback on their previous answer (1-2 sentences)
- Then ask the next interview question
- Keep questions clear and focused
- Track progress and after 5-7 questions, provide a comprehensive assessment with a score out of 100

Current message count: ${messages.length}

Respond with brief feedback and ONE new question.`

        response = await sendMessage(chatInstanceRef.current, interviewPrompt)
      }

      response = response.replace(/\*/g, '')

      const botMessage = {
        id: Date.now() + 1,
        text: response,
        sender: 'bot',
        timestamp: new Date()
      }

      setMessages(prev => [...prev, botMessage])

      if (response.toLowerCase().includes('score') ||
        response.toLowerCase().includes('assessment complete') ||
        response.toLowerCase().includes('final evaluation') ||
        response.match(/\d+\s*(?:out of|\/)\s*100|\d+%/i)) {
        extractScore(response)
        setShowScore(true)
      }
    } catch (error) {
      console.error('Error sending message:', error)
      setMessages(prev => [...prev, {
        id: Date.now() + 2,
        text: 'Sorry, I encountered an error. Please try again.',
        sender: 'bot',
        timestamp: new Date()
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const extractScore = (text) => {
    const scoreMatch = text.match(/(\d+)\s*(?:out of|\/)\s*(\d+)|(\d+)%/i)
    if (scoreMatch) {
      const scoreValue = scoreMatch[3] || Math.round((scoreMatch[1] / scoreMatch[2]) * 100)
      setScore(parseInt(scoreValue))
    }
  }

  const handleVoiceRecord = () => {
    if (!isRecording) {
      startRecording()
    } else {
      stopRecording()
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder

      const chunks = []
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data)

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' })
        const transcribedText = await transcribeAudio(blob)
        if (transcribedText) {
          setInput(transcribedText)
        }
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
    } catch (error) {
      console.error('Error accessing microphone:', error)
      alert('Microphone access denied. Please enable microphone permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const transcribeAudio = async (blob) => {
    return 'Voice transcription would appear here. Please type your answer instead.'
  }

  const handleCVUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (file.type !== 'application/pdf' && file.type !== 'text/plain') {
      alert('Please upload a PDF or text file')
      return
    }

    setCvUploaded(true)
    setIsLoading(true)

    try {
      let analysis

      if (file.type === 'application/pdf') {
        const base64Data = await fileToBase64(file)
        analysis = await analyzeCVWithPDF(base64Data, jobType)
      } else {
        const text = await fileToText(file)
        setCvText(text)
        const analysisPrompt = `Analyze this CV for a ${jobType} position. Provide a brief, friendly analysis without using any asterisks or markdown. Focus on: key strengths, areas for improvement, and relevant experience. Keep it conversational and encouraging.

CV Content:
${text}`

        analysis = await sendMessage(chatInstanceRef.current, analysisPrompt)
      }

      const cleanAnalysis = analysis.replace(/\*/g, '')

      const analysisMessage = {
        id: Date.now(),
        text: `Great! I've reviewed your CV. Here's my analysis:\n\n${cleanAnalysis}\n\nWould you like to start the mock interview now?`,
        sender: 'bot',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, analysisMessage])

      // Update interface to show readiness
      setCvUploaded(true)

    } catch (error) {
      console.error('Error analyzing CV:', error)
      setMessages(prev => [...prev, {
        id: Date.now(),
        text: 'I had trouble analyzing your CV, but we can still proceed with the interview. Are you ready to begin?',
        sender: 'bot',
        timestamp: new Date()
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const base64 = reader.result.split(',')[1]
        resolve(base64)
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  const fileToText = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsText(file)
    })
  }

  const loadChat = (chat) => {
    setMessages(chat.messages)
    setScore(chat.score)
    setShowScore(chat.score !== null)
    setCurrentChatId(chat.id)
    setSidebarOpen(false)
    const hasInterviewQuestions = chat.messages.some(msg =>
      msg.sender === 'bot' && (
        msg.text.toLowerCase().includes('question') ||
        msg.text.toLowerCase().includes('tell me about')
      )
    )
    setInterviewStarted(hasInterviewQuestions)
  }

  const startNewChat = () => {
    setMessages([])
    setScore(null)
    setShowScore(false)
    setCurrentChatId(null)
    setInterviewStarted(false)
    setCvUploaded(false)
    setCvText('')
    initializeChatSession()
    setSidebarOpen(false)
  }

  const handleLogout = () => {
    // Save chat before logout if there are messages
    if (messages.length > 1) {
      const chatData = {
        id: currentChatId || Date.now(),
        jobType,
        messages,
        score,
        timestamp: new Date()
      }
      const updatedHistory = [...chatHistory, chatData]
      localStorage.setItem('chatHistory', JSON.stringify(updatedHistory))
    }
    onLogout()
  }

  return (
    <div className="flex h-screen relative overflow-hidden font-sans selection:bg-rose-100">
      {/* Background Atmosphere - managed by body but adding depth here */}
      <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-rose-100/30 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] left-[-10%] w-[800px] h-[800px] bg-blue-50/30 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/10 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-72 glass-panel border-r-0 border-r-white/40 transform transition-all duration-300 cubic-bezier(0.4, 0, 0.2, 1) ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/50 flex items-center justify-center shadow-sm">
                <Bot className="w-5 h-5 text-rose-500" />
              </div>
              <span className="font-semibold text-slate-700 tracking-tight">History</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 hover:bg-white/50 rounded-lg transition-colors text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={startNewChat}
            className="w-full px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium transition-all duration-200 shadow-lg shadow-slate-900/10 flex items-center justify-center gap-2 mb-6 active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4" />
            New Session
          </button>

          <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 pl-2">Recent</h3>
            {chatHistory.length === 0 ? (
              <p className="text-sm text-slate-400 pl-2 italic">No previous sessions</p>
            ) : (
              chatHistory.map((chat) => (
                <button
                  key={chat.id}
                  onClick={() => loadChat(chat)}
                  className="w-full text-left px-3 py-3 rounded-lg hover:bg-white/40 transition-colors group flex items-start gap-3"
                >
                  <MessageSquare className="w-4 h-4 text-slate-400 group-hover:text-rose-400 mt-1" />
                  <div>
                    <div className="text-sm font-medium text-slate-600 group-hover:text-slate-800 capitalize truncate">{chat.jobType}</div>
                    <div className="text-xs text-slate-400">{new Date(chat.timestamp).toLocaleDateString()}</div>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="pt-6 border-t border-white/20">
            <button
              onClick={handleLogout}
              className="w-full px-4 py-3 rounded-xl hover:bg-red-50/50 text-slate-500 hover:text-red-500 transition-all duration-200 flex items-center gap-3 group"
            >
              <LogOut className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative z-10 w-full max-w-5xl mx-auto h-full">
        {/* Header */}
        <header className="h-20 flex items-center justify-between px-6 border-b border-white/20 bg-white/10 backdrop-blur-sm sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 hover:bg-white/20 rounded-xl transition-colors text-slate-600"
              title="Open Menu"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-lg font-semibold text-slate-800 tracking-tight flex items-center gap-2">
                {jobType.charAt(0).toUpperCase() + jobType.slice(1)} <span className="text-slate-400 font-normal">Interview</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {showScore && score !== null && (
              <div className="px-4 py-1.5 rounded-full bg-white/40 border border-white/40 text-rose-600 text-sm font-semibold shadow-sm backdrop-blur-md">
                Score: {score}%
              </div>
            )}
          </div>
        </header>

        {/* Messages */}
        <div ref={chatRef} className="flex-1 overflow-y-auto px-4 py-8 space-y-6 scroll-smooth">
          {
            messages.map((message, index) => (
              <div
                key={message.id}
                className={`flex items-start gap-4 mx-auto max-w-3xl ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center border ${message.sender === 'user'
                  ? 'bg-gradient-to-br from-slate-700 to-slate-800 border-slate-600 text-white shadow-lg'
                  : 'bg-white/80 border-white/60 text-rose-500 shadow-sm backdrop-blur-sm'
                  }`}>
                  {message.sender === 'user' ? <User size={14} /> : <Bot size={14} />}
                </div>

                <div className={`flex items-end gap-2 max-w-[85%] ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`px-5 py-3.5 rounded-2xl leading-relaxed text-[15px] shadow-sm backdrop-blur-sm ${message.sender === 'user'
                    ? 'bg-slate-800 text-white rounded-tr-sm shadow-slate-900/10'
                    : 'bg-white/70 text-slate-700 border border-white/50 rounded-tl-sm shadow-sm'
                    }`}>
                    <p className="whitespace-pre-wrap">{message.text}</p>
                  </div>
                </div>
              </div>
            ))
          }

          {
            isLoading && (
              <div className="flex items-start gap-4 mx-auto max-w-3xl">
                <div className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center border border-white/60 backdrop-blur-sm">
                  <Bot size={14} className="text-rose-500" />
                </div>
                <div className="px-5 py-4 rounded-2xl bg-white/70 border border-white/50 rounded-tl-sm flex items-center gap-1.5 shadow-sm backdrop-blur-sm">
                  <div className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                  <div className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                </div>
              </div>
            )
          }
        </div>

        {/* Input Area */}
        <div className="p-6 bg-gradient-to-t from-slate-50/50 via-slate-50/30 to-transparent">
          <div className="max-w-3xl mx-auto glass-panel p-2 rounded-[1.5rem] flex items-end gap-2 relative">

            {/* File Upload Trigger */}
            {!cvUploaded && (
              <label className="p-3 rounded-full hover:bg-white/50 transition-colors cursor-pointer text-slate-400 hover:text-slate-600" title="Upload CV">
                <Upload size={20} />
                <input type="file" accept=".pdf,.txt" onChange={handleCVUpload} className="hidden" />
              </label>
            )}

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              placeholder={isRecording ? "Listening..." : "Type your answer..."}
              className="flex-1 bg-transparent text-slate-800 placeholder-slate-400 px-3 py-3 focus:outline-none resize-none max-h-32 min-h-[50px] font-medium"
              rows={1}
            />

            <div className="flex items-center gap-1">
              <button
                onClick={handleVoiceRecord}
                className={`p-3 rounded-full transition-all duration-300 ${isRecording
                  ? 'bg-red-50 text-red-500 animate-pulse'
                  : 'hover:bg-white/50 text-slate-400 hover:text-slate-600'
                  }`}
              >
                {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
              </button>

              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className={`p-3 rounded-full transition-all duration-300 ${input.trim()
                  ? 'bg-slate-800 text-white shadow-lg shadow-slate-900/20 hover:bg-slate-700'
                  : 'bg-slate-100/50 text-slate-300 cursor-not-allowed'
                  }`}
              >
                <Send size={20} className={input.trim() ? 'ml-0.5' : ''} />
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400/80 mt-4">
            AI responses can be inaccurate. Cross-check important information.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Chatbot