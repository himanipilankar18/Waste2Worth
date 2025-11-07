import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { TrustBadge, TrustQuote } from "@/components/ui/trust-quote";
import { ThemeToggleWithText } from "@/components/ui/theme-toggle";

export function ThemeShowcase() {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-4 font-heading">
          New Theme Showcase
        </h2>
        <p className="text-muted-foreground font-body">
          Clean, calm, and confident aesthetic with trust and readability focus
        </p>
      </div>

      {/* Color Palette */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="font-heading">Color Palette</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary rounded-lg mx-auto mb-2"></div>
              <p className="text-sm font-body">Primary<br/>Deep Green</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-secondary rounded-lg mx-auto mb-2"></div>
              <p className="text-sm font-body">Secondary<br/>Golden Yellow</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-accent rounded-lg mx-auto mb-2"></div>
              <p className="text-sm font-body">Accent<br/>Soft Red</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-muted rounded-lg mx-auto mb-2"></div>
              <p className="text-sm font-body">Muted<br/>Gray</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Badges */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="font-heading">Status Badges</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <StatusBadge status="available">Available</StatusBadge>
            <StatusBadge status="claimed">Claimed</StatusBadge>
            <StatusBadge status="in-progress">In Progress</StatusBadge>
            <StatusBadge status="completed">Completed</StatusBadge>
          </div>
        </CardContent>
      </Card>

      {/* Buttons */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="font-heading">Button Variants</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button variant="default">Default</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="trust">Trust</Button>
            <Button variant="success">Success</Button>
            <Button variant="warning">Warning</Button>
            <Button variant="info">Info</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
          </div>
        </CardContent>
      </Card>

      {/* Trust Components */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="font-heading">Trust Components</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TrustBadge>Trusted by 12,000+ users</TrustBadge>
          <TrustQuote author="Waste2Worth Community">
            Empowering communities through responsible giving.
          </TrustQuote>
        </CardContent>
      </Card>

      {/* Theme Toggle */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="font-heading">Theme Toggle</CardTitle>
        </CardHeader>
        <CardContent>
          <ThemeToggleWithText />
        </CardContent>
      </Card>
    </div>
  );
}


















