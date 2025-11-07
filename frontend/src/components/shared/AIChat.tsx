import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { MessageCircle, Send, Bot, User, X, Sparkles } from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

const AIChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: "👋 Hi! I'm your Waste2Worth assistant. I can help you with donations, finding urgent food items, or answering questions about our platform. How can I help you today?",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const generateBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('food') || lowerMessage.includes('urgent') || lowerMessage.includes('expir')) {
      return "🍎 I found 3 urgent food donations expiring within 2 days near you:\n\n• Fresh Bread - Downtown Bakery (1 day left)\n• Dairy Products - Fresh Valley (2 days left)\n• Organic Vegetables - Green Farm (1 day left)\n\nWould you like me to help you claim any of these?";
    }
    
    if (lowerMessage.includes('donate') || lowerMessage.includes('add')) {
      return "📦 To add a donation, click the 'Add New Donation' button in your donor dashboard. Make sure to:\n\n✓ Include clear photos\n✓ Set accurate expiry dates for food\n✓ Provide pickup location\n✓ Choose the right category\n\nNeed help with anything specific?";
    }
    
    if (lowerMessage.includes('claim') || lowerMessage.includes('ngo')) {
      return "🤝 To claim donations as an NGO:\n\n1. Browse available donations\n2. Use filters to find what you need\n3. Click 'Claim Donation' on items\n4. Coordinate pickup with donors\n\nNote: Your NGO needs to be verified first. Need help with verification?";
    }
    
    if (lowerMessage.includes('verify') || lowerMessage.includes('verification')) {
      return "✅ NGO Verification Process:\n\n1. Upload registration documents\n2. Admin reviews (24-48 hours)\n3. Get approval notification\n4. Start claiming donations!\n\nCurrently pending verification? Check your dashboard for status updates.";
    }
    
    if (lowerMessage.includes('impact') || lowerMessage.includes('environment')) {
      return "🌱 Your Impact with Waste2Worth:\n\n• Every donation prevents waste from landfills\n• Food donations can feed families in need\n• 1kg of rescued food = 2.5kg CO₂ saved\n• Clothing donations support vulnerable communities\n\nCheck your dashboard to see your personal impact metrics!";
    }
    
    // Default responses
    const defaultResponses = [
      "I'm here to help with Waste2Worth! Ask me about donations, finding urgent items, or how our platform works.",
      "Try asking about:\n• Finding urgent food donations\n• How to add a donation\n• NGO verification process\n• Your environmental impact",
      "Need specific help? I can assist with donations, claims, verification, or platform navigation. What would you like to know?"
    ];
    
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate bot thinking time
    setTimeout(() => {
      const botResponse: Message = {
        id: Math.random().toString(36).substr(2, 9),
        type: 'bot',
        content: generateBotResponse(userMessage.content),
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button 
              size="lg"
              className="rounded-full w-16 h-16 bg-sage hover:bg-sage/90 shadow-hover group"
            >
              <MessageCircle className="w-6 h-6 group-hover:scale-110 transition-transform" />
            </Button>
          </DialogTrigger>
          
          <DialogContent className="sm:max-w-[450px] h-[600px] flex flex-col p-0 bg-card border-border">
            <DialogHeader className="p-6 pb-4 border-b border-border">
              <DialogTitle className="flex items-center space-x-2">
                <div className="p-2 bg-sage rounded-full">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <span className="text-lg font-semibold">AI Assistant</span>
                  <Badge className="ml-2 bg-success/10 text-success border-success">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Online
                  </Badge>
                </div>
              </DialogTitle>
            </DialogHeader>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex items-start space-x-2 max-w-[80%] ${
                    message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                  }`}>
                    <div className={`p-2 rounded-full ${
                      message.type === 'user' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-sage text-white'
                    }`}>
                      {message.type === 'user' ? (
                        <User className="w-4 h-4" />
                      ) : (
                        <Bot className="w-4 h-4" />
                      )}
                    </div>
                    <div className={`p-3 rounded-lg ${
                      message.type === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-foreground'
                    }`}>
                      <p className="text-sm whitespace-pre-line">{message.content}</p>
                      <p className="text-xs opacity-70 mt-1">
                        {message.timestamp.toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="flex items-start space-x-2">
                    <div className="p-2 rounded-full bg-sage text-white">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="p-3 rounded-lg bg-muted">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-border">
              <div className="flex space-x-2">
                <Input
                  placeholder="Ask me anything about Waste2Worth..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1 bg-input border-border/50"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isTyping}
                  className="bg-sage hover:bg-sage/90 px-4"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                AI Assistant • Powered by Waste2Worth
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default AIChat;