import { Hero, type HeroCopy } from "./sections/Hero";
import { AiAssistantSection } from "./sections/AiAssistantSection";
import { PlatformCategories } from "./sections/PlatformCategories";
import { AiMarketplace } from "./sections/AiMarketplace";
import { LiveDashboardDemo } from "./sections/LiveDashboardDemo";
import { CoreProductGrid } from "./sections/CoreProductGrid";
import { WorkflowBuilder } from "./sections/WorkflowBuilder";
import { AiAgentsGrid } from "./sections/AiAgentsGrid";
import { IntegrationsSection } from "./sections/IntegrationsSection";
import { IndustrySolutions } from "./sections/IndustrySolutions";
import { RoleBasedSolutions } from "./sections/RoleBasedSolutions";
import { ReportingSection } from "./sections/ReportingSection";
import { EnterpriseSection } from "./sections/EnterpriseSection";
import { LearningCenter } from "./sections/LearningCenter";
import { TestimonialsSection } from "./sections/TestimonialsSection";
import { PricingSection } from "./sections/PricingSection";
import { FaqSection } from "./sections/FaqSection";

/** Sections alternate between the plain and the raised background. */
/** Left out on phones, where the same points are already covered by other sections. */
const desktopOnly = new Set<() => React.ReactNode>([
  CoreProductGrid,
  AiMarketplace,
  RoleBasedSolutions,
  EnterpriseSection,
]);

const sections = [
  AiAssistantSection,
  PlatformCategories,
  CoreProductGrid,
  WorkflowBuilder,
  LiveDashboardDemo,
  IntegrationsSection,
  AiAgentsGrid,
  AiMarketplace,
  IndustrySolutions,
  RoleBasedSolutions,
  ReportingSection,
  EnterpriseSection,
  LearningCenter,
  TestimonialsSection,
  PricingSection,
  FaqSection,
];

export function MarketingHome({ hero }: { hero?: HeroCopy }) {
  return (
    <>
      <Hero copy={hero} />
      {sections.map((SectionComponent, index) => (
        <div key={index} className={desktopOnly.has(SectionComponent) ? "hidden md:block" : undefined}>
          <SectionComponent />
        </div>
      ))}
    </>
  );
}
