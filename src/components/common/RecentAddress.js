import React from "react";
import {
  Box,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Typography,
} from "@mui/material";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import HistoryIcon from "@mui/icons-material/History";
import { useTranslation } from "react-i18next";

const normalizeAddressItem = (item) => {
  if (!item || typeof item !== "object") return null;
  const address = item.address || item.location_name || item.description;
  if (!address) return null;
  return {
    ...item,
    address,
    latitude: item.latitude ?? item.lat,
    longitude: item.longitude ?? item.lng,
  };
};

/**
 * Dropdown list of quick location actions (current location, map picker, and
 * recent destination addresses) used by RentalSearchLocation.
 */
const RecentAddress = ({
  handleMouseDownRecentAddresses,
  recentlyAddress,
  setOpenMap,
}) => {
  const { t } = useTranslation();

  const recentList = (
    Array.isArray(recentlyAddress)
      ? recentlyAddress
      : recentlyAddress
      ? [recentlyAddress]
      : []
  )
    .map(normalizeAddressItem)
    .filter(Boolean);

  return (
    <Paper
      elevation={3}
      sx={{
        borderRadius: "0 0 8px 8px",
        overflow: "hidden",
      }}
    >
      <List dense disablePadding>
        <ListItemButton
          onMouseDown={(e) => {
            e.preventDefault();
            handleMouseDownRecentAddresses?.(e, { isCurrent: "current" });
          }}
        >
          <ListItemIcon sx={{ minWidth: 34 }}>
            <MyLocationIcon fontSize="small" color="primary" />
          </ListItemIcon>
          <ListItemText
            primary={t("Use Current Location")}
            primaryTypographyProps={{ fontSize: "13px", fontWeight: 500 }}
          />
        </ListItemButton>

        {setOpenMap ? (
          <ListItemButton
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setOpenMap(true);
            }}
          >
            <ListItemIcon sx={{ minWidth: 34 }}>
              <LocationOnOutlinedIcon fontSize="small" color="primary" />
            </ListItemIcon>
            <ListItemText
              primary={t("Set from map")}
              primaryTypographyProps={{ fontSize: "13px", fontWeight: 500 }}
            />
          </ListItemButton>
        ) : null}

        {recentList.length > 0 ? (
          <>
            <Divider />
            <Box sx={{ px: 2, pt: 1, pb: 0.5 }}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontWeight: 600 }}
              >
                {t("Recent Addresses")}
              </Typography>
            </Box>
            {recentList.map((item, idx) => (
              <ListItemButton
                key={`${item.address}-${idx}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleMouseDownRecentAddresses?.(e, item);
                }}
              >
                <ListItemIcon sx={{ minWidth: 34 }}>
                  <HistoryIcon fontSize="small" color="action" />
                </ListItemIcon>
                <ListItemText
                  primary={item.address}
                  primaryTypographyProps={{
                    fontSize: "13px",
                    noWrap: true,
                  }}
                />
              </ListItemButton>
            ))}
          </>
        ) : null}
      </List>
    </Paper>
  );
};

export default RecentAddress;
