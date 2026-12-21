import { ComprimirTool } from "@/components/ComprimirTool";
import { SubPagina, metadataDe } from "@/components/SubPagina";

export const metadata = metadataDe("comprimir-pdf");

export default function Page() {
  return (
    <SubPagina slug="comprimir-pdf">
      <ComprimirTool />
    </SubPagina>
  );
}
