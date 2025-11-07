import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth, UserRole } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { Recycle, Loader2, Upload } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'donor' as UserRole,
  });
  const [phone, setPhone] = useState('');
  const [verificationDoc, setVerificationDoc] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setVerificationDoc(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (formData.password !== formData.confirmPassword) {
      toast({ title: 'Password mismatch', variant: 'destructive' });
      return;
    }
  
    if (!/^[6-9][0-9]{9}$/.test(phone)) {
      toast({ title: 'Enter valid 10-digit Indian mobile', variant: 'destructive' });
      return;
    }
  
    if (formData.role === 'ngo' && !verificationDoc) {
      toast({ title: 'Verification required', variant: 'destructive' });
      return;
    }
  
    setIsLoading(true);
  
    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('email', formData.email);
      data.append('password', formData.password);
      data.append('role', formData.role);
      data.append('phone', phone);
      if (verificationDoc) data.append('verificationDoc', verificationDoc);
  
      const response = await fetch('http://localhost:8080/auth/register', {
        method: 'POST',
        body: data,
        credentials: 'include', // ✅ important for httpOnly cookie
      });
  
      const result = await response.json();
  
      if (!response.ok) throw new Error(result.message || 'Registration failed');
  
      toast({
        title: 'Registration successful!',
        description:
          formData.role === 'ngo'
            ? 'Your application is pending verification. Please login to continue.'
            : 'Account created successfully! Please login to continue.',
      });

      navigate('/login');
    } catch (err: any) {
      toast({
        title: 'Registration failed',
        description: err.message,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-background py-12 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Recycle className="w-12 h-12 text-primary animate-float-slow" />
          </div>
          <h1 className="text-3xl font-bold text-primary font-heading">
            Join Waste2Worth
          </h1>
          <p className="text-muted-foreground mt-2">
            Create your account and start making an impact
          </p>
        </div>

        <Card className="card-hover bg-card border-border/50 shadow-trust">
          <CardHeader>
            <CardTitle>Create Account</CardTitle>
            <CardDescription>Fill in your details to get started</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  required
                  className="bg-input border-border/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  required
                  className="bg-input border-border/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  required
                  className="bg-input border-border/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Mobile Number (India)</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="10-digit mobile (starts 6-9)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  pattern="^[6-9][0-9]{9}$"
                  maxLength={10}
                  required
                  className="bg-input border-border/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  required
                  className="bg-input border-border/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">I am a...</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value: UserRole) => handleInputChange('role', value)}
                >
                  <SelectTrigger className="bg-input border-border/50">
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="donor">Donor (Individual/Organization)</SelectItem>
                    <SelectItem value="ngo">NGO (Non-Profit Organization)</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.role === 'ngo' && (
                <div className="space-y-2">
                  <Label htmlFor="verification">Verification Document</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      id="verification"
                      type="file"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                      onChange={handleFileChange}
                      className="bg-input border-border/50 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/80"
                    />
                    <Upload className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Upload registration certificate, tax exemption document, or other verification
                  </p>
                </div>
              )}

              <Button
                type="submit"
                variant="trust"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  'Create Account'
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link to="/login" className="font-medium text-primary hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Register;
