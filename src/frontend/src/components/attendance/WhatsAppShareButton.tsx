import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useI18n } from '../../hooks/useI18n';
import type { StudentView } from '../../backend';
import { generateWhatsAppMessage, generateWhatsAppUrl } from '../../utils/whatsapp';
import { validateMobileNumber } from '../../utils/validation';
import { MessageCircle } from 'lucide-react';

interface WhatsAppShareButtonProps {
  student: StudentView;
  present: boolean;
  date: Date;
}

export default function WhatsAppShareButton({ student, present, date }: WhatsAppShareButtonProps) {
  const { t, language } = useI18n();

  const isValidMobile = validateMobileNumber(student.parentMobile);

  const handleShare = () => {
    if (!isValidMobile) return;

    const message = generateWhatsAppMessage(student.studentName, present, date, language);
    const url = generateWhatsAppUrl(student.parentMobile, message);
    window.open(url, '_blank');
  };

  if (!isValidMobile) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="lg" variant="outline" disabled className="h-12">
              <MessageCircle className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>{t('missingMobile')}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <Button size="lg" variant="outline" onClick={handleShare} className="h-12">
      <MessageCircle className="h-5 w-5 text-green-600" />
    </Button>
  );
}
