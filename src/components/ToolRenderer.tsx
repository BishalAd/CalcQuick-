import { lazy, Suspense } from 'react';
import { ScientificCalculator } from './ScientificCalculator';

const AgeCalculatorTool = lazy(() => import('./tools/HealthTools').then((m) => ({ default: m.AgeCalculatorTool })));
const BmiCalculatorTool = lazy(() => import('./tools/HealthTools').then((m) => ({ default: m.BmiCalculatorTool })));
const BmrCalorieTdeeTool = lazy(() => import('./tools/HealthTools').then((m) => ({ default: m.BmrCalorieTdeeTool })));
const BodyFatCalculatorTool = lazy(() => import('./tools/HealthTools').then((m) => ({ default: m.BodyFatCalculatorTool })));
const DateCalculatorTool = lazy(() => import('./tools/HealthTools').then((m) => ({ default: m.DateCalculatorTool })));
const DueDateCalculatorTool = lazy(() => import('./tools/HealthTools').then((m) => ({ default: m.DueDateCalculatorTool })));
const IdealWeightCalculatorTool = lazy(() => import('./tools/HealthTools').then((m) => ({ default: m.IdealWeightCalculatorTool })));
const WaterIntakeCalculatorTool = lazy(() => import('./tools/HealthTools').then((m) => ({ default: m.WaterIntakeCalculatorTool })));

const AnnuityCalculatorTool = lazy(() => import('./tools/FinanceTools').then((m) => ({ default: m.AnnuityCalculatorTool })));
const AutoLoanCalculatorTool = lazy(() => import('./tools/FinanceTools').then((m) => ({ default: m.AutoLoanCalculatorTool })));
const CompoundInterestTool = lazy(() => import('./tools/FinanceTools').then((m) => ({ default: m.CompoundInterestTool })));
const CreditCardPayoffTool = lazy(() => import('./tools/FinanceTools').then((m) => ({ default: m.CreditCardPayoffTool })));
const FractionCalculatorTool = lazy(() => import('./tools/FinanceTools').then((m) => ({ default: m.FractionCalculatorTool })));
const LoanEmiCalculatorTool = lazy(() => import('./tools/FinanceTools').then((m) => ({ default: m.LoanEmiCalculatorTool })));
const MortgageCalculatorTool = lazy(() => import('./tools/FinanceTools').then((m) => ({ default: m.MortgageCalculatorTool })));
const OvertimeCalculatorTool = lazy(() => import('./tools/FinanceTools').then((m) => ({ default: m.OvertimeCalculatorTool })));
const PercentageCalculatorTool = lazy(() => import('./tools/FinanceTools').then((m) => ({ default: m.PercentageCalculatorTool })));
const RetirementCalculatorTool = lazy(() => import('./tools/FinanceTools').then((m) => ({ default: m.RetirementCalculatorTool })));
const SalaryCalculatorTool = lazy(() => import('./tools/FinanceTools').then((m) => ({ default: m.SalaryCalculatorTool })));
const TipCalculatorTool = lazy(() => import('./tools/FinanceTools').then((m) => ({ default: m.TipCalculatorTool })));

const CountdownTimerTool = lazy(() => import('./tools/ProductivityTools').then((m) => ({ default: m.CountdownTimerTool })));
const OnlineRulerTool = lazy(() => import('./tools/ProductivityTools').then((m) => ({ default: m.OnlineRulerTool })));
const PomodoroTimerTool = lazy(() => import('./tools/ProductivityTools').then((m) => ({ default: m.PomodoroTimerTool })));
const StopwatchTool = lazy(() => import('./tools/ProductivityTools').then((m) => ({ default: m.StopwatchTool })));
const WordAndCharacterCounterTool = lazy(() => import('./tools/ProductivityTools').then((m) => ({ default: m.WordAndCharacterCounterTool })));

const DiscountCalculatorTool = lazy(() => import('./tools/ExtraCalculators').then((m) => ({ default: m.DiscountCalculatorTool })));
const GpaCalculatorTool = lazy(() => import('./tools/ExtraCalculators').then((m) => ({ default: m.GpaCalculatorTool })));
const SalesTaxCalculatorTool = lazy(() => import('./tools/ExtraCalculators').then((m) => ({ default: m.SalesTaxCalculatorTool })));
const StandardDeviationCalculatorTool = lazy(() => import('./tools/ExtraCalculators').then((m) => ({ default: m.StandardDeviationCalculatorTool })));

const ImageCompressorTool = lazy(() => import('./tools/ImageTools').then((m) => ({ default: m.ImageCompressorTool })));
const ImageFiltersTool = lazy(() => import('./tools/ImageTools').then((m) => ({ default: m.ImageFiltersTool })));
const ImageTransformTool = lazy(() => import('./tools/ImageTools').then((m) => ({ default: m.ImageTransformTool })));

const ImagesToPdfTool = lazy(() => import('./tools/PdfTools').then((m) => ({ default: m.ImagesToPdfTool })));
const PdfMergerTool = lazy(() => import('./tools/PdfTools').then((m) => ({ default: m.PdfMergerTool })));
const PdfMetadataEditorTool = lazy(() => import('./tools/PdfTools').then((m) => ({ default: m.PdfMetadataEditorTool })));
const PdfOrganizerTool = lazy(() => import('./tools/PdfTools').then((m) => ({ default: m.PdfOrganizerTool })));
const PdfWatermarkAndPageNumbersTool = lazy(() => import('./tools/PdfTools').then((m) => ({ default: m.PdfWatermarkAndPageNumbersTool })));
const PdfSignerTool = lazy(() => import('./tools/PdfTools').then((m) => ({ default: m.PdfSignerTool })));
const SinglePdfProcessorTool = lazy(() => import('./tools/PdfTools').then((m) => ({ default: m.SinglePdfProcessorTool })));

const BackgroundRemoverTool = lazy(() => import('./tools/EditorTools').then((m) => ({ default: m.BackgroundRemoverTool })));
const ImageAnnotatorEditorTool = lazy(() => import('./tools/EditorTools').then((m) => ({ default: m.ImageAnnotatorEditorTool })));
const MarkdownLiveEditorTool = lazy(() => import('./tools/EditorTools').then((m) => ({ default: m.MarkdownLiveEditorTool })));
const CssVisualStudioTool = lazy(() => import('./tools/EditorTools').then((m) => ({ default: m.CssVisualStudioTool })));

const AudioConverterAndReducerTool = lazy(() => import('./tools/MediaTools').then((m) => ({ default: m.AudioConverterAndReducerTool })));
const AudioToolsView = lazy(() => import('./tools/MediaTools').then((m) => ({ default: m.AudioToolsView })));
const VideoToMp3Tool = lazy(() => import('./tools/MediaTools').then((m) => ({ default: m.VideoToMp3Tool })));
const VideoToolsView = lazy(() => import('./tools/MediaTools').then((m) => ({ default: m.VideoToolsView })));

const Base64Tool = lazy(() => import('./tools/DeveloperTools').then((m) => ({ default: m.Base64Tool })));
const HtmlFormatterTool = lazy(() => import('./tools/DeveloperTools').then((m) => ({ default: m.HtmlFormatterTool })));
const JsonFormatterTool = lazy(() => import('./tools/DeveloperTools').then((m) => ({ default: m.JsonFormatterTool })));
const UrlEncoderTool = lazy(() => import('./tools/DeveloperTools').then((m) => ({ default: m.UrlEncoderTool })));
const UuidGeneratorTool = lazy(() => import('./tools/DeveloperTools').then((m) => ({ default: m.UuidGeneratorTool })));

const ColorPaletteTool = lazy(() => import('./tools/GeneratorAndConverterTools').then((m) => ({ default: m.ColorPaletteTool })));
const PasswordGeneratorTool = lazy(() => import('./tools/GeneratorAndConverterTools').then((m) => ({ default: m.PasswordGeneratorTool })));
const QrCodeGeneratorTool = lazy(() => import('./tools/GeneratorAndConverterTools').then((m) => ({ default: m.QrCodeGeneratorTool })));
const UnitConverterTool = lazy(() => import('./tools/GeneratorAndConverterTools').then((m) => ({ default: m.UnitConverterTool })));

function ToolLoadingFallback() {
  return (
    <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
      Loading tool...
    </div>
  );
}

export function ToolRenderer({ toolId }: { toolId: string }) {
  const renderTool = () => {
    switch (toolId) {
      case 'scientific-calculator':
        return <ScientificCalculator />;
      case 'fraction-calculator':
        return <FractionCalculatorTool />;
      case 'age-calculator':
        return <AgeCalculatorTool />;
      case 'date-calculator':
        return <DateCalculatorTool />;
      case 'bmi-calculator':
        return <BmiCalculatorTool />;
      case 'body-fat-calculator':
        return <BodyFatCalculatorTool />;
      case 'ideal-weight-calculator':
        return <IdealWeightCalculatorTool />;
      case 'bmr-calculator':
        return <BmrCalorieTdeeTool mode="bmr" />;
      case 'calorie-calculator':
        return <BmrCalorieTdeeTool mode="calorie" />;
      case 'tdee-calculator':
        return <BmrCalorieTdeeTool mode="tdee" />;
      case 'water-intake-calculator':
        return <WaterIntakeCalculatorTool />;
      case 'due-date-calculator':
        return <DueDateCalculatorTool />;
      case 'mortgage-calculator':
        return <MortgageCalculatorTool />;
      case 'loan-emi-calculator':
        return <LoanEmiCalculatorTool />;
      case 'auto-loan-calculator':
        return <AutoLoanCalculatorTool />;
      case 'retirement-calculator':
        return <RetirementCalculatorTool />;
      case 'salary-calculator':
        return <SalaryCalculatorTool />;
      case 'compound-interest-calculator':
        return <CompoundInterestTool />;
      case 'credit-card-payoff-calculator':
        return <CreditCardPayoffTool />;
      case 'annuity-calculator':
        return <AnnuityCalculatorTool />;
      case 'tip-calculator':
        return <TipCalculatorTool />;
      case 'overtime-calculator':
        return <OvertimeCalculatorTool />;
      case 'percentage-calculator':
        return <PercentageCalculatorTool />;
      case 'word-counter':
        return <WordAndCharacterCounterTool mode="word" />;
      case 'character-counter':
        return <WordAndCharacterCounterTool mode="character" />;
      case 'pomodoro-timer':
        return <PomodoroTimerTool />;
      case 'countdown-timer':
        return <CountdownTimerTool />;
      case 'stopwatch':
        return <StopwatchTool />;
      case 'online-ruler':
        return <OnlineRulerTool />;
      case 'gpa-calculator':
        return <GpaCalculatorTool />;
      case 'discount-calculator':
        return <DiscountCalculatorTool />;
      case 'sales-tax-calculator':
        return <SalesTaxCalculatorTool />;
      case 'standard-deviation-calculator':
        return <StandardDeviationCalculatorTool />;
      case 'image-compressor':
        return <ImageCompressorTool />;
      case 'image-size-reducer':
        return <ImageCompressorTool defaultTargetMode />;
      case 'image-resizer':
        return <ImageTransformTool mode="resize" />;
      case 'image-cropper':
        return <ImageTransformTool mode="crop" />;
      case 'image-format-converter':
        return <ImageTransformTool mode="convert" />;
      case 'image-rotator':
        return <ImageTransformTool mode="rotate" />;
      case 'image-filters':
        return <ImageFiltersTool />;
      case 'background-remover':
        return <BackgroundRemoverTool />;
      case 'image-editor':
        return <ImageAnnotatorEditorTool />;
      case 'pdf-merger':
        return <PdfMergerTool />;
      case 'pdf-splitter':
        return <SinglePdfProcessorTool mode="split" />;
      case 'pdf-compressor':
        return <SinglePdfProcessorTool mode="compress" />;
      case 'pdf-page-extractor':
        return <SinglePdfProcessorTool mode="extract" />;
      case 'pdf-rotator':
        return <SinglePdfProcessorTool mode="rotate" />;
      case 'pdf-organizer':
        return <PdfOrganizerTool />;
      case 'pdf-watermark':
        return <PdfWatermarkAndPageNumbersTool />;
      case 'pdf-signer':
        return <PdfSignerTool />;
      case 'images-to-pdf':
        return <ImagesToPdfTool />;
      case 'pdf-metadata-editor':
        return <PdfMetadataEditorTool />;
      case 'audio-tools':
        return <AudioToolsView />;
      case 'audio-converter':
        return <AudioConverterAndReducerTool mode="converter" />;
      case 'audio-size-reducer':
        return <AudioConverterAndReducerTool mode="reducer" />;
      case 'video-to-mp3':
        return <VideoToMp3Tool />;
      case 'video-tools':
        return <VideoToolsView />;
      case 'json-formatter':
        return <JsonFormatterTool />;
      case 'base64-encoder-decoder':
        return <Base64Tool />;
      case 'url-encoder-decoder':
        return <UrlEncoderTool />;
      case 'html-formatter':
        return <HtmlFormatterTool />;
      case 'uuid-generator':
        return <UuidGeneratorTool />;
      case 'markdown-editor':
        return <MarkdownLiveEditorTool />;
      case 'css-gradient-editor':
        return <CssVisualStudioTool />;
      case 'qr-code-generator':
        return <QrCodeGeneratorTool />;
      case 'password-generator':
        return <PasswordGeneratorTool />;
      case 'color-palette-generator':
        return <ColorPaletteTool />;
      case 'unit-converter':
        return <UnitConverterTool />;
      case 'length-converter':
        return <UnitConverterTool fixedCategory="length" />;
      case 'weight-converter':
        return <UnitConverterTool fixedCategory="weight" />;
      case 'temperature-converter':
        return <UnitConverterTool fixedCategory="temperature" />;
      case 'data-storage-converter':
        return <UnitConverterTool fixedCategory="data" />;
      default:
        return <p className="text-sm text-slate-500">Tool module not found.</p>;
    }
  };

  return <Suspense fallback={<ToolLoadingFallback />}>{renderTool()}</Suspense>;
}
