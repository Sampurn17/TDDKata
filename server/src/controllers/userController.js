const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');
const AppError = require('../utils/AppError');

const toggleWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new AppError('User not found', 404);

  const { eventId } = req.params;
  const idx = user.wishlist.findIndex((id) => id.toString() === eventId);
  if (idx === -1) {
    user.wishlist.push(eventId);
  } else {
    user.wishlist.splice(idx, 1);
  }

  await user.save();
  res.json({ wishlist: user.wishlist });
});

module.exports = { toggleWishlist };
