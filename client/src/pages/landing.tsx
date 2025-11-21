import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Cloud, Upload, Lock, Zap, Infinity, Shield } from "lucide-react";
import heroImage from "@assets/generated_images/hero_cloud_storage_visualization.png";
import unlimitedIcon from "@assets/generated_images/unlimited_storage_icon.png";
import fastIcon from "@assets/generated_images/fast_upload_icon.png";
import secureIcon from "@assets/generated_images/secure_storage_icon.png";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image with Dark Wash */}
        <div className="absolute inset-0 z-0">
          <img 
            src={heroImage} 
            alt="Cloud storage visualization" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/80" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Cloud className="h-16 w-16 text-primary-foreground" />
            <h1 className="text-6xl lg:text-7xl font-bold text-primary-foreground">
              CloudVault
            </h1>
          </div>
          <p className="text-2xl lg:text-3xl text-primary-foreground/90 mb-4 font-medium">
            Unlimited Cloud Storage, Completely Free
          </p>
          <p className="text-xl lg:text-2xl text-primary-foreground/75 mb-12 max-w-3xl mx-auto">
            Store unlimited photos, videos, and files using Telegram's powerful infrastructure. 
            Fast, secure, and accessible anywhere.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Button 
              size="lg" 
              className="h-14 px-8 text-lg font-semibold"
              onClick={() => window.location.href = '/api/login'}
              data-testid="button-get-started"
            >
              <Upload className="mr-2 h-5 w-5" />
              Get Started Free
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="h-14 px-8 text-lg font-semibold bg-background/20 backdrop-blur-sm border-primary-foreground/30 text-primary-foreground hover:bg-background/30"
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              data-testid="button-learn-more"
            >
              Learn More
            </Button>
          </div>

          {/* Floating Preview Cards */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card className="p-6 bg-background/10 backdrop-blur-md border-primary-foreground/20 hover-elevate">
              <Infinity className="h-10 w-10 text-primary-foreground mb-3" />
              <h3 className="text-lg font-semibold text-primary-foreground mb-2">Unlimited Storage</h3>
              <p className="text-sm text-primary-foreground/70">No limits on file size or quantity</p>
            </Card>
            <Card className="p-6 bg-background/10 backdrop-blur-md border-primary-foreground/20 hover-elevate">
              <Zap className="h-10 w-10 text-primary-foreground mb-3" />
              <h3 className="text-lg font-semibold text-primary-foreground mb-2">Lightning Fast</h3>
              <p className="text-sm text-primary-foreground/70">Quick uploads and instant access</p>
            </Card>
            <Card className="p-6 bg-background/10 backdrop-blur-md border-primary-foreground/20 hover-elevate">
              <Shield className="h-10 w-10 text-primary-foreground mb-3" />
              <h3 className="text-lg font-semibold text-primary-foreground mb-2">Secure & Private</h3>
              <p className="text-sm text-primary-foreground/70">Your files are encrypted and safe</p>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              Everything You Need in Cloud Storage
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Powered by Telegram's infrastructure, CloudVault offers enterprise-grade storage for everyone
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="p-8 hover-elevate">
              <div className="flex items-center justify-center mb-6">
                <img src={unlimitedIcon} alt="Unlimited storage" className="h-20 w-20 object-contain" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-center">Unlimited Storage</h3>
              <p className="text-muted-foreground text-center">
                Upload as many files as you want. Photos, videos, documents - no limits, no restrictions.
              </p>
            </Card>

            <Card className="p-8 hover-elevate">
              <div className="flex items-center justify-center mb-6">
                <img src={fastIcon} alt="Fast uploads" className="h-20 w-20 object-contain" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-center">Fast Uploads</h3>
              <p className="text-muted-foreground text-center">
                Lightning-fast upload speeds powered by Telegram's global CDN. Your files sync instantly.
              </p>
            </Card>

            <Card className="p-8 hover-elevate">
              <div className="flex items-center justify-center mb-6">
                <img src={secureIcon} alt="Secure storage" className="h-20 w-20 object-contain" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-center">Secure Access</h3>
              <p className="text-muted-foreground text-center">
                Your files are stored securely with end-to-end encryption. Access them from any device.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-6 bg-muted/30">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">How It Works</h2>
            <p className="text-xl text-muted-foreground">Get started in three simple steps</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-6">
                1
              </div>
              <h3 className="text-xl font-bold mb-3">Create Account</h3>
              <p className="text-muted-foreground">
                Sign up with your email or social account in seconds
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-6">
                2
              </div>
              <h3 className="text-xl font-bold mb-3">Upload Files</h3>
              <p className="text-muted-foreground">
                Drag and drop your photos, videos, and documents
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-6">
                3
              </div>
              <h3 className="text-xl font-bold mb-3">Access Anywhere</h3>
              <p className="text-muted-foreground">
                View and download your files from any device, anytime
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div>
              <div className="text-5xl font-bold text-primary mb-2">∞</div>
              <p className="text-xl font-semibold mb-1">Storage Capacity</p>
              <p className="text-muted-foreground">Unlimited space for all your files</p>
            </div>
            <div>
              <div className="text-5xl font-bold text-primary mb-2">100%</div>
              <p className="text-xl font-semibold mb-1">Free Forever</p>
              <p className="text-muted-foreground">No hidden costs or premium plans</p>
            </div>
            <div>
              <div className="text-5xl font-bold text-primary mb-2">24/7</div>
              <p className="text-xl font-semibold mb-1">Always Available</p>
              <p className="text-muted-foreground">Access your files anytime, anywhere</p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-r from-primary/10 to-primary/5">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl lg:text-5xl font-bold mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of users storing unlimited files securely in the cloud
          </p>
          <Button 
            size="lg" 
            className="h-14 px-12 text-lg font-semibold"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-final-cta"
          >
            <Upload className="mr-2 h-5 w-5" />
            Start Uploading for Free
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t">
        <div className="max-w-6xl mx-auto text-center text-muted-foreground">
          <p>&copy; 2025 CloudVault. Unlimited cloud storage powered by Telegram.</p>
        </div>
      </footer>
    </div>
  );
}
