import { DividirTool } from "@/components/DividirTool";
import { SubPagina, metadataDe } from "@/components/SubPagina";

export const metadata = metadataDe("dividir-pdf");

export default function Page() {
  return (
    <SubPagina slug="dividir-pdf">
      <DividirTool />
    </SubPagina>
  );
}
