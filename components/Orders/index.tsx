"use client";

import React, { useEffect, useState } from "react";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Pagination,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  tableCellClasses,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useDispatch, useSelector } from "react-redux";
import { getListOrders, updateOrderStatus } from "@/redux/slice/payment";
import { cancelOrderById } from "@/services/api/payment";
import Notify from "../Notify";
import { RootState } from "@/redux/store";
import { getDictionary } from "@/get-dictionary";
import { ListOrders } from "@/types/payment";
import StatusOrder from "../StatusOrder";
import Link from "next/link";
import { Locale } from "@/i18n-config";
import NoData from "../../public/images/no-data.png";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: "var(--color-primary)",
    color: theme.palette.common.white,
    fontWeight: 700,
    fontSize: { xs: 14, sm: 18 },
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: { xs: 12, sm: 16 },
  },
}));

const StyledTableRow = styled(TableRow)(() => ({
  // hide last border
  "&:last-child td, &:last-child th": {
    border: 0,
  },
}));

export default function Orders({
  dictionary,
  params,
}: {
  params: Locale;
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
}) {
  const dispatch = useDispatch();
  const { listOrder, isLoadingListOrder } = useSelector(
    (state: RootState) => state.payment,
  );
  const [page, setPage] = useState<number>(1);
  const [listDataOrders, setListDataOrders] = useState<ListOrders[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState<boolean>(false);

  const handleConfirmCancelOrder = async () => {
    if (!cancelTargetId || isCancelling) return;
    setIsCancelling(true);
    try {
      const result = await cancelOrderById(cancelTargetId);
      const nextStatus = result?.status || "cancelled";
      setListDataOrders((prev) =>
        prev.map((item) =>
          String(item.id) === String(cancelTargetId)
            ? { ...item, status: nextStatus }
            : item,
        ),
      );
      dispatch(updateOrderStatus({ id: cancelTargetId, status: nextStatus }));
      Notify({ message: dictionary.orders.cancelOrderSuccess, type: "success" });
      setCancelTargetId(null);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("notifications:refresh"));
      }
    } catch (error: unknown) {
      const apiMsg = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      Notify({
        message: apiMsg || dictionary.orders.cancelOrderFailed,
        type: "error",
      });
    } finally {
      setIsCancelling(false);
    }
  };

  useEffect(() => {
    setListDataOrders(listOrder.items);
  }, [listOrder]);

  useEffect(() => {
    setListDataOrders([]);
    dispatch(getListOrders({ limit: 10, offset: page }));
    setIsInitialLoading(false);
  }, [page, dispatch]);

  const isLoading = isInitialLoading || isLoadingListOrder;

  const totalPage = listOrder.pagination.total
    ? Math.ceil(listOrder.pagination.total / 10)
    : 0;

  return (
    <div className="2xl:px-0 xs:px-6 py-8 max-w-[1312px] mx-auto">
      {isLoading || listDataOrders.length > 0 ? (
        <>
          <div className="mb-8 flex justify-center">
            <p className="xs:text-[24px] sm:text-[32px] font-bold">
              {dictionary.orders.ordersList}
            </p>
          </div>
          <TableContainer
            component={Paper}
            sx={{ borderRadius: "var(--radius-card)", overflow: "hidden" }}
          >
            <Table sx={{ minWidth: 700 }} aria-label="customized table">
              <TableHead>
                <TableRow>
                  <StyledTableCell sx={{ maxWidth: "200px" }}>
                    {dictionary.orders.code}
                  </StyledTableCell>
                  <StyledTableCell sx={{ maxWidth: "250px" }} align="center">
                    {dictionary.orders.paymentMethod}
                  </StyledTableCell>
                  <StyledTableCell align="center">
                    {dictionary.orders.totalPrice}
                  </StyledTableCell>
                  <StyledTableCell align="center">
                    {dictionary.orders.status}
                  </StyledTableCell>
                  <StyledTableCell align="center">
                    {dictionary.orders.action}
                  </StyledTableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading
                  ? [...Array(6)].map((_, index) => (
                      <StyledTableRow key={index}>
                        <StyledTableCell>
                          <Skeleton variant="text" width={110} height={24} />
                        </StyledTableCell>
                        <StyledTableCell align="center">
                          <Skeleton
                            variant="text"
                            width={100}
                            height={24}
                            sx={{ mx: "auto" }}
                          />
                        </StyledTableCell>
                        <StyledTableCell align="center">
                          <Skeleton
                            variant="text"
                            width={60}
                            height={24}
                            sx={{ mx: "auto" }}
                          />
                        </StyledTableCell>
                        <StyledTableCell align="center">
                          <Skeleton
                            variant="rounded"
                            width={110}
                            height={28}
                            sx={{ mx: "auto", borderRadius: "9999px" }}
                          />
                        </StyledTableCell>
                        <StyledTableCell align="center">
                          <Skeleton
                            variant="text"
                            width={60}
                            height={24}
                            sx={{ mx: "auto" }}
                          />
                        </StyledTableCell>
                      </StyledTableRow>
                    ))
                  : listDataOrders.map((row, index) => (
                  <StyledTableRow key={`${row.id}-${index}`} hover>
                    <StyledTableCell component="th" scope="row">
                      {row.code}
                    </StyledTableCell>
                    <StyledTableCell align="center">
                      {row.payment_method_name}
                    </StyledTableCell>
                    <StyledTableCell align="center">
                      {row.total}
                    </StyledTableCell>
                    <StyledTableCell align="center">
                      <StatusOrder
                        status={row.status}
                        dictionary={dictionary}
                      />
                    </StyledTableCell>
                    <StyledTableCell align="center">
                      <div className="flex items-center justify-center gap-3">
                        <Link
                          href={`/${params}/orders/${row.id}`}
                          className="text-[14px] font-semibold underline cursor-pointer text-[var(--color-primary)]"
                        >
                          {dictionary.orders.detail}
                        </Link>
                        {(row.status === "open" ||
                          row.status === "pending") && (
                          <button
                            type="button"
                            onClick={() => setCancelTargetId(String(row.id))}
                            className="px-2.5 py-1 text-[12px] font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-[8px] transition-colors cursor-pointer"
                          >
                            {dictionary.orders.cancelOrder}
                          </button>
                        )}
                      </div>
                    </StyledTableCell>
                  </StyledTableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <div className="mt-6 flex justify-end">
            <Pagination
              count={totalPage}
              onChange={(e, value) => setPage(value)}
            />
          </div>
        </>
      ) : (
        <div className="my-[64px] max-w-[375px] mx-auto">
          <div className="flex justify-center">
            <img src={NoData.src} alt="no-data" />
          </div>
          <p className="mt-8 text-center text-[18px] font-semibold">
            {dictionary.common.noData}
          </p>
        </div>
      )}

      {/* Cancel Order Confirmation Dialog */}
      <Dialog
        open={Boolean(cancelTargetId)}
        onClose={() => !isCancelling && setCancelTargetId(null)}
        PaperProps={{ sx: { borderRadius: "16px", p: 0.5 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#2B2D33" }}>
          {dictionary.orders.confirmCancelTitle}
        </DialogTitle>
        <DialogContent>
          <p className="text-[14px] text-[#596780]">
            {dictionary.orders.confirmCancelDesc}
          </p>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setCancelTargetId(null)}
            disabled={isCancelling}
            sx={{ textTransform: "none", color: "#6B7280", fontWeight: 600 }}
          >
            {dictionary.common.cancel}
          </Button>
          <Button
            onClick={handleConfirmCancelOrder}
            disabled={isCancelling}
            variant="contained"
            color="error"
            sx={{
              textTransform: "none",
              fontWeight: 600,
              borderRadius: "10px",
              boxShadow: "none",
            }}
          >
            {isCancelling ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              dictionary.orders.cancelOrder
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
