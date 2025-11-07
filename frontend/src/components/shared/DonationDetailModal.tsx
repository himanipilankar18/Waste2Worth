import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X, MapPin, Package, User, CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';

interface DonationDetailModalProps {
  open: boolean;
  onClose: () => void;
  donation: {
    id: string;
    title: string;
    description: string;
    category: string;
    quantity: number | string;
    address: string;
    pickupDescription?: string;
    donorName?: string;
    claimedBy?: string;
    status: string;
    imageUrl?: string;
  } | null;
  onClaim?: (id: string) => void;
  showDelete?: boolean;
  onDelete?: (id: string) => void;
}

const DonationDetailModal = ({ open, onClose, donation, onClaim, showDelete = false, onDelete }: DonationDetailModalProps) => {
  const [displayAddress, setDisplayAddress] = useState<string>(donation?.address || '—');

  useEffect(() => {
    if (!donation) return;
    const addr = (donation.address || '').trim();
    const isCoords = /^\s*-?\d{1,2}\.\d+\s*,\s*-?\d{1,3}\.\d+\s*$/.test(addr);
    if (!isCoords) {
      setDisplayAddress(addr || '—');
      return;
    }
    const [latStr, lngStr] = addr.split(',');
    const lat = Number(latStr);
    const lon = Number(lngStr);
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`, {
      headers: { Accept: 'application/json' },
    })
      .then((r) => r.json())
      .then((data) => setDisplayAddress(data?.display_name || addr))
      .catch(() => setDisplayAddress(addr));
  }, [donation]);

  if (!open || !donation) return null;

  const canClaim = donation.status === 'available' && !!onClaim;

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="max-w-[650px] w-[90vw] p-0 overflow-hidden rounded-2xl bg-card border border-border shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-md bg-background/80 hover:bg-background border border-border"
        >
          <X className="w-4 h-4" />
        </button>

        {donation.imageUrl ? (
          <div className="bg-muted">
            <img
              src={donation.imageUrl}
              alt={donation.title}
              className="w-full object-contain max-h-[250px]"
            />
          </div>
        ) : null}

        <div className="p-5 space-y-3 max-h-[70vh] overflow-y-auto">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-foreground">{donation.title}</h2>
            <Badge variant="outline" className="capitalize">{donation.category}</Badge>
          </div>

          <p className="text-sm text-muted-foreground">{donation.description}</p>

          <div className="grid grid-cols-1 gap-2 text-sm">
            <div className="flex items-center gap-2"><Package className="w-4 h-4 text-primary" /> {donation.quantity} items</div>
            <div className="flex items-start gap-2"><MapPin className="w-4 h-4 text-primary mt-0.5" /> <span>{displayAddress}</span></div>
            {donation.pickupDescription ? (
              <div className="pl-6 text-muted-foreground">{donation.pickupDescription}</div>
            ) : null}
            <div className="flex items-center gap-2"><User className="w-4 h-4 text-primary" /> Donor: {donation.donorName || 'Unknown'}</div>
            {donation.claimedBy ? (
              <div className="flex items-center gap-2 text-green-600 dark:text-green-400"><CheckCircle2 className="w-4 h-4" /> Claimed by: {donation.claimedBy}</div>
            ) : null}
          </div>

          <div className="flex gap-2 pt-2">
            {canClaim && (
              <Button className="flex-1" onClick={() => onClaim?.(donation.id)}>Claim Donation</Button>
            )}
            {showDelete && (
              <Button variant="destructive" className="flex-1" onClick={() => onDelete?.(donation.id)}>Delete</Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DonationDetailModal;


