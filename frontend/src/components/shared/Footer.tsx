import { Heart, Recycle, Mail, Phone, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { api } from '@/services/api';
import { useNavigate } from 'react-router-dom';

const Footer = () => {
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      // Send to backend - backend will handle Firestore if needed
      await api.post('/api/contact', formData);
      toast({
        title: "Success",
        description: "Thank you for contacting us! We'll get back to you soon.",
      });
      setFormData({ name: '', email: '', message: '' });
      setContactModalOpen(false);
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <footer className="bg-[#111315] border-t border-[#262C35] mt-20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <Recycle className="w-8 h-8 text-[#8ECF8F] animate-float-slow" />
              <span className="text-2xl font-bold text-[#8ECF8F]">
                Waste2Worth
              </span>
            </div>
            <p className="text-[#94A0AF] mb-4 max-w-md">
              Connecting donors and NGOs to transform waste into worth. 
              Building a sustainable future, one donation at a time.
            </p>
            <div className="flex items-center space-x-2 text-sm text-[#94A0AF]">
              <span>Made with</span>
              <Heart className="w-4 h-4 text-red-500 animate-pulse" />
              <span>for our planet</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-[#ECECEC] mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm text-[#94A0AF]">
              <li><a href="/" className="hover:text-[#8ECF8F] transition-colors">Home</a></li>
              <li><a href="/register" className="hover:text-[#8ECF8F] transition-colors">Become a Donor</a></li>
              <li><a href="/register" className="hover:text-[#8ECF8F] transition-colors">Register NGO</a></li>
              <li><a href="#" className="hover:text-[#8ECF8F] transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-[#8ECF8F] transition-colors">How It Works</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold text-[#ECECEC] mb-4">Contact Us</h3>
            <div className="space-y-3 text-sm text-[#94A0AF]">
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4" />
                <span>hello@waste2worth.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 mt-0.5" />
                <span>123 Sustainability St<br />Green City, GC 12345</span>
              </div>
              <Button
                variant="outline"
                className="mt-4 bg-[#171A1C] border-[#262C35] text-[#ECECEC] hover:bg-[rgba(142,207,143,0.1)] hover:text-[#8ECF8F] hover:border-[#8ECF8F] rounded-xl"
                onClick={() => setContactModalOpen(true)}
              >
                <Mail className="w-4 h-4 mr-2" />
                Contact Us
              </Button>
            </div>
          </div>
        </div>

        <div className="border-t border-[#262C35] mt-8 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-[#94A0AF]">
          <p>&copy; 2024 Waste2Worth. All rights reserved.</p>
          <p className="mt-2 md:mt-0">🌱 Turning Waste Into Worth, One Item at a Time</p>
        </div>
      </div>
    </footer>

    {/* Contact Form Modal */}
    <Dialog open={contactModalOpen} onOpenChange={setContactModalOpen}>
      <DialogContent className="max-w-md w-full rounded-xl bg-[#171A1C] border border-[#262C35] p-8 shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl font-medium text-[#ECECEC]">Contact Us</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-[#ECECEC]">Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="rounded-xl bg-[#111315] border-[#262C35] text-[#ECECEC] placeholder:text-[#94A0AF]"
              placeholder="Your name"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-[#ECECEC]">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="rounded-xl bg-[#111315] border-[#262C35] text-[#ECECEC] placeholder:text-[#94A0AF]"
              placeholder="your.email@example.com"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="message" className="text-[#ECECEC]">Message</Label>
            <Textarea
              id="message"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="rounded-xl bg-[#111315] border-[#262C35] text-[#ECECEC] placeholder:text-[#94A0AF]"
              placeholder="Your message..."
              rows={4}
              required
            />
          </div>
          <div className="flex flex-col gap-2 pt-4">
            <Button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#8ECF8F] hover:bg-[#9EDF9F] text-black font-medium rounded-xl py-2 transition-all duration-150"
            >
              {submitting ? "Sending..." : "Send"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setContactModalOpen(false);
              }}
              className="text-[#94A0AF] hover:text-[#ECECEC] text-sm mt-3 w-full"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
    </>
  );
};

export default Footer;