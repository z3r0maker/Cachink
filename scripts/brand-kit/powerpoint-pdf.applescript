-- Exports one PowerPoint presentation, already open, to PDF, then closes only that one.
--
--   osascript powerpoint-pdf.applescript "<file name>" "<pdf path inside PowerPoint's container>"
--
-- Called by deck-preview.ts.

on isOpen(deckName)
	tell application "Microsoft PowerPoint"
		try
			set openNames to name of every presentation
		on error
			return false
		end try
	end tell
	-- While PowerPoint is still starting, the list comes back as «missing value».
	if openNames is missing value then return false
	repeat with openName in openNames
		if (openName as text) is deckName then return true
	end repeat
	return false
end isOpen

on run argv
	set deckName to item 1 of argv
	set outPosix to item 2 of argv
	set outHfs to (POSIX file outPosix) as text
	set found to false
	repeat 80 times
		if isOpen(deckName) then
			set found to true
			exit repeat
		end if
		delay 0.5
	end repeat
	if not found then error "presentation did not open: " & deckName
	delay 1
	tell application "Microsoft PowerPoint"
		save presentation deckName in outHfs as save as PDF
	end tell
	delay 0.5
	if isOpen(deckName) then
		tell application "Microsoft PowerPoint"
			close presentation deckName saving no
			-- PowerPoint 16.115 opens nothing more once a script has closed its last
			-- presentation, so it is quit when nothing else is open, and only then.
			if (count of presentations) is 0 then quit saving no
		end tell
		return "closed " & deckName
	end if
	return "exported; presentation name changed"
end run
