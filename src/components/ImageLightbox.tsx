import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export function ImageLightbox({
  images,
  index,
  onIndexChange,
  onClose,
}: {
  images: string[];
  index: number | null;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}) {
  const open = index !== null && images.length > 0;
  const i = index ?? 0;
  const go = (d: number) => onIndexChange((i + d + images.length) % images.length);
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="max-w-3xl p-4"
        onKeyDown={(e) => {
          if (images.length < 2) return;
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
      >
        <DialogTitle className="text-sm text-muted-foreground">
          Image {i + 1} of {images.length}
        </DialogTitle>
        <div className="relative flex items-center justify-center">
          {open && (
            <img
              src={images[i]}
              alt={`Attached image ${i + 1}`}
              className="max-h-[70vh] w-auto max-w-full rounded-xl object-contain"
            />
          )}
          {images.length > 1 && (
            <>
              <Button
                type="button"
                size="icon"
                variant="subtle"
                aria-label="Previous image"
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full shadow-card"
                onClick={() => go(-1)}
              >
                <ChevronLeft />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="subtle"
                aria-label="Next image"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full shadow-card"
                onClick={() => go(1)}
              >
                <ChevronRight />
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
