import React, { useEffect, useMemo, useState } from "react";
import { Box, Stack, Typography, alpha } from "@mui/material";
import { useTheme } from "@emotion/react";
import { useTranslation } from "react-i18next";
import moment from "moment";
import CustomImageContainer from "../CustomImageContainer";
import orderConfirmImage from "../my-orders/assets/order-confirmed.png";
import shippedImage from "../my-orders/assets/shhiped.png";
import outForDelivery from "../my-orders/assets/out-for-delivery.png";

/**
 * Computes the target delivery Date (ms) from order processing/delivery time and base timestamp.
 */
const getTargetTimestamp = (order) => {
  if (!order) return null;

  let minTime = order.processing_time != null ? Number(order.processing_time) || 0 : 0;
  const deliveryTime = order?.store?.delivery_time;

  if (deliveryTime && order.processing_time == null) {
    const match = String(deliveryTime).match(/\d+/);
    if (match) {
      const parsedValue = Number.parseInt(match[0], 10);
      const lower = String(deliveryTime).toLowerCase();
      if (lower.includes("hr") || lower.includes("hour")) {
        minTime = parsedValue * 60;
      } else if (lower.includes("day")) {
        minTime = parsedValue * 1440;
      } else {
        minTime = parsedValue;
      }
    }
  }

  const timeStr = order.schedule_at || order.created_at;
  if (!timeStr) return null;

  const hasTimezone =
    String(timeStr).includes("Z") ||
    String(timeStr).includes("+") ||
    String(timeStr).includes("T");
  const parsedMoment = hasTimezone
    ? moment(timeStr).local()
    : moment.utc(timeStr, "YYYY-MM-DD HH:mm:ss").local();

  if (!parsedMoment.isValid()) return null;

  return parsedMoment.add(minTime, "minutes").valueOf();
};

const getProgressStep = (status) => {
  if (status === "pending") return 1;
  if (status === "confirmed" || status === "accepted") return 2;
  if (status === "processing" || status === "handover") return 3;
  if (status === "picked_up") return 4;
  if (status === "delivered") return 5;
  return 0;
};

const getStatusImage = (status) => {
  if (status === "pending") return orderConfirmImage.src;
  if (
    status === "confirmed" ||
    status === "accepted" ||
    status === "processing" ||
    status === "handover"
  ) {
    return shippedImage.src;
  }
  return outForDelivery.src;
};

export const shouldShowFloatingTimer = (order) => {
  if (!order) return false;
  const terminalStatuses = ["delivered", "failed", "canceled"];
  if (terminalStatuses.includes(order.order_status)) return false;

  if (order.schedule_at) {
    const scheduleMoment = moment(order.schedule_at);
    if (scheduleMoment.isValid() && scheduleMoment.isAfter(moment())) {
      return false;
    }
  }

  if (
    order.order_type === "parcel" &&
    (order.processing_time == null || Number(order.processing_time) <= 0)
  ) {
    return false;
  }

  return true;
};

const OrderFloatingTimer = ({ order }) => {
  const theme = useTheme();
  const { t } = useTranslation();

  const targetTimestamp = useMemo(() => getTargetTimestamp(order), [order]);

  const [remainingSeconds, setRemainingSeconds] = useState(() => {
    if (!targetTimestamp) return 0;
    return Math.max(0, Math.floor((targetTimestamp - Date.now()) / 1000));
  });

  useEffect(() => {
    if (!targetTimestamp) {
      setRemainingSeconds(0);
      return undefined;
    }

    const updateRemaining = () => {
      const diff = Math.max(0, Math.floor((targetTimestamp - Date.now()) / 1000));
      setRemainingSeconds(diff);
      return diff;
    };

    if (updateRemaining() <= 0) {
      return undefined;
    }

    const interval = setInterval(() => {
      if (updateRemaining() <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [targetTimestamp]);

  if (!shouldShowFloatingTimer(order)) {
    return null;
  }

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")} : ${String(
    seconds
  ).padStart(2, "0")}`;
  const statusStep = getProgressStep(order?.order_status);
  const formattedStatus = order?.order_status
    ? order.order_status.replace(/_/g, " ")
    : "";

  return (
    <Box
      sx={{
        width: 300,
        maxWidth: "calc(100% - 24px)",
        p: 1.5,
        bgcolor: theme.palette.background.paper,
        borderRadius: "12px",
        boxShadow: "0px 4px 16px rgba(0, 0, 0, 0.12)",
        pointerEvents: "auto",
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center">
        <CustomImageContainer
          src={getStatusImage(order?.order_status)}
          width="48px"
          height="48px"
          objectFit="contain"
          alt={formattedStatus || "order status"}
        />
        <Stack spacing={0.25} minWidth={0} flex={1}>
          <Typography
            fontSize="18px"
            fontWeight={700}
            color={theme.palette.text.primary}
            lineHeight={1.2}
          >
            {formattedTime} {t("min")} {t("left")}
          </Typography>
          <Typography
            fontSize="12px"
            color={theme.palette.text.secondary}
            noWrap
          >
            {t("Your order is")} {t(formattedStatus)}
          </Typography>
        </Stack>
      </Stack>

      <Stack direction="row" spacing={0.75} mt={1.25}>
        {[0, 1, 2].map((index) => {
          const isCompleted = statusStep > index;
          return (
            <Box
              key={index}
              sx={{
                flex: 1,
                height: 4,
                borderRadius: "4px",
                bgcolor: isCompleted
                  ? theme.palette.primary.main
                  : alpha(theme.palette.primary.main, 0.2),
              }}
            />
          );
        })}
      </Stack>
    </Box>
  );
};

export default OrderFloatingTimer;
