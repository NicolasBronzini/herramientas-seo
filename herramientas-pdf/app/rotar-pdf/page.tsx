import { RotarTool } from "@/components/RotarTool";
import { SubPagina, metadataDe } from "@/components/SubPagina";

export const metadata = metadataDe("rotar-pdf");

export default function Page() {
  return (
    <SubPagina slug="rotar-pdf">
      <RotarTool />
    </SubPagina>
  );
}
