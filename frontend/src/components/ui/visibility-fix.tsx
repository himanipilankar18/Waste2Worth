import React from 'react';

// Component to ensure text visibility
export const VisibilityFix: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className = "" 
}) => {
  return (
    <div className={`text-foreground font-medium ${className}`}>
      {children}
    </div>
  );
};

// Component for better text contrast
export const HighContrastText: React.FC<{ 
  children: React.ReactNode; 
  className?: string;
  variant?: 'primary' | 'secondary' | 'muted';
}> = ({ 
  children, 
  className = "",
  variant = 'primary'
}) => {
  const variantClasses = {
    primary: 'text-foreground font-semibold',
    secondary: 'text-foreground font-medium',
    muted: 'text-foreground opacity-80'
  };

  return (
    <span className={`${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
};

// Component for visible buttons
export const VisibleButton: React.FC<{
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'primary' | 'secondary';
}> = ({ 
  children, 
  className = "",
  variant = 'default'
}) => {
  const variantClasses = {
    default: 'bg-background text-foreground border border-border',
    primary: 'bg-primary text-primary-foreground',
    secondary: 'bg-secondary text-secondary-foreground'
  };

  return (
    <button className={`px-4 py-2 rounded-md font-medium transition-colors ${variantClasses[variant]} ${className}`}>
      {children}
    </button>
  );
};















