-- Every amount of game money became a hundred times larger. Companies are converted by the engine when they are opened (upgrade in app/engine.js).
-- Records in play_event keep the numbers of their time. Their version says which: full-v4 and older are a hundredth.
update purchase set cash = cash * 100;
