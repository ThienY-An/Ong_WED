import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FarmerStatistic } from "@/types";

interface StatisticsTableProps {
  data: FarmerStatistic[];
}

const StatisticsTable = ({ data }: StatisticsTableProps) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead>Tên Nông Dân</TableHead>
          <TableHead className="text-right">Tổ Ong</TableHead>
          <TableHead className="text-right">Tổng Sản Lượng (kg)</TableHead>
          <TableHead className="text-right">TB/Tổ (kg)</TableHead>
          <TableHead>Thu Hoạch Gần Nhất</TableHead>
          <TableHead>Trạng Thái</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((farmer) => (
          <TableRow key={farmer.id}>
            <TableCell className="font-medium">{farmer.id}</TableCell>
            <TableCell>{farmer.name}</TableCell>
            <TableCell className="text-right">{farmer.hives}</TableCell>
            <TableCell className="text-right">{farmer.totalOutput}</TableCell>
            <TableCell className="text-right">{farmer.avgOutput}</TableCell>
            <TableCell>{farmer.lastHarvest}</TableCell>
            <TableCell>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                farmer.status === "active" 
                  ? "bg-primary/10 text-primary" 
                  : "bg-muted text-muted-foreground"
              }`}>
                {farmer.status === "active" ? "Hoạt Động" : "Không Hoạt Động"}
              </span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default StatisticsTable;
